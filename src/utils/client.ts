import PubNub from 'pubnub';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

import { VtbTravelPlanData } from '../models';
import { VtbConfig } from '../utils/interfaces';

export class VtbClientOptions {
  apiKey: string = 'TyMmPw.FvRODQ:NDve34aOuSR1uYPP';
  origin: string = 'pubnub.ably.io';

  key: string = '';
  token: string | null = '';
  useStub: boolean = false;
  stubDataPath: string | null = null;

  parseUrl(_url: string) {
    const url = new URL(_url);
    const key = url.searchParams.get('key');

    if (!key) {
      throw new Error('Missing key!');
    }

    this.key = key;
    this.token = url.searchParams.get('token');
  }

  fromConfig(config: Partial<VtbConfig['client']>) {
    if (config) {
      this.apiKey = config.apiKey ?? this.apiKey;
      this.origin = config.origin ?? this.origin;
      this.useStub = config.useStub ?? this.useStub;
      this.stubDataPath = config.stubDataPath ?? this.stubDataPath;
    }
  }
}

interface PubNubMessage {
  message: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

// a map that translates this property names
// to the property names used in the backend
const property_mapping = {
  description: 'additionalText',
  additional_description: 'subAdditionalText',
  subtitle: 'subTitle',
}

export class VtbBackendClient {
  public options: VtbClientOptions;
  private pubnub: PubNub | undefined;
  private uuid;

  constructor(options: VtbClientOptions) {
    this.options = options;
    this.uuid = uuidv4(); // generate uuid for this client
    // this.initialize(this.options.apiKey);\
  }

  public initialize() {
    const key = this.options.key;

    if (!this.pubnub) {
      this.pubnub = new PubNub({
        ssl: true,
        authKey: key,
        uuid: this.uuid,
        origin: this.options.origin || 'pubnub.ably.io',
        subscribeKey: this.options.apiKey,
        publishKey: this.options.apiKey
      });
    }
  }

  public async requestTravelplan(): Promise<VtbTravelPlanData> {
    if (this.options.useStub) {
      console.info('[vtbBackendClient] Stub requestTravelplan');
      
      if (this.options.stubDataPath) {
        try {
          const response = await fetch(this.options.stubDataPath);
          if (!response.ok) {
            throw new Error(`Failed to fetch stub data from ${this.options.stubDataPath}: ${response.statusText}`);
          }
          const result = await response.json();
          
          if (result && typeof result === 'object' && result.data) {
            return result.data as VtbTravelPlanData;
          }
          return result as VtbTravelPlanData;
        } catch (e) {
          console.warn('[vtbBackendClient] Failed to load stub data from path, falling back to hardcoded stub.', e);
        }
      }

      return {
        title: 'Stub Travel Plan',
        subtitle: 'Stub Subtitle',
        start_date: dayjs(),
        end_date: dayjs().add(7, 'day'),
        duration: 7,
        parties: {},
        flight_elements: [],
        car_rental_elements: [],
        extra_fields: {},
        covers: [],
      } as VtbTravelPlanData;
    }

    if (!this.pubnub) {
      throw new Error('PubNub is not initialized');
    }

    const pubnub = this.pubnub;

    // subsctribe to channel
    const channel = pubnub.channel(this.options.key);
    const subscription = channel.subscription({});

    return new Promise((resolve, error) => {
      subscription.addListener({
        message: async (msg: PubNubMessage) => {
          console.info('received message ', msg);

          if (msg && msg.message && msg.message.fileName) {
            console.info(msg.message.fileName);

            const file_url = encodeURIComponent(
              `https://vtb-live-mode.s3.eu-west-1.amazonaws.com/${msg.message.fileName}`
            );

            const proxy_url = `https://www.bureau97.nl/vtb-preview-proxy?url=${file_url}`;

            const response = await fetch(proxy_url);

            try {
              const result = await response.json();
              resolve(result.data);
            } catch (e) {
              console.warn(e);
              error(e);
            }

            /**
             * result.body.token
             * result.body.itinerary
             * result.data
             */

            // resolve(result.data);

            subscription.unsubscribe();
          }
        }
      });

      subscription.subscribe();

      pubnub.publish({
        message: { livePreviewReady: true },
        channel: this.options.key
      });
    });
  }

  public async saveTextChange(
    objectId: string,
    propertyName: string,
    content: string
  ) {
    if (this.options.useStub) {
      console.info('[vtbBackendClient] Stub saveTextChange', {
        objectId,
        propertyName,
        content
      });
      return;
    }

    // @ts-ignore
    const backendPropertyName = property_mapping[propertyName] || propertyName;

    const message = {
      uuid: this.uuid,
      propertyName: backendPropertyName,
      newValue: content,
      vtbObjectId: objectId
    };

    console.log('[vtbBackendClient] saveTextChange', {
      propertyName: propertyName,
      backendPropertyName: backendPropertyName,
      message: message
    });

    if (!this.pubnub) {
      console.error('PubNub is not initialized');
      return;
    }

    this.pubnub.publish({
      message: message,
      channel: this.options.key
    });
  }
}