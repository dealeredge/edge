import { AxiosError, AxiosHeaders } from 'axios';
import { firstValueFrom } from 'rxjs';

import { HttpService } from '@nestjs/axios';
import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  Optional,
} from '@nestjs/common';

import { ITokenStorage } from './interfaces/token-storage.interface';

// Types and Interfaces

/**
 * OAuth2 token response from /authorize/token endpoint
 */
export interface OAuthTokenResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  scope?: string;
}

/**
 * Token cache structure for memory and Redis storage
 */
export interface TokenCache {
  token: string;
  tokenType: string;
  expiresAt: Date;
  issuedAt: Date;
}

/**
 * Service configuration options
 */
export interface MotiveRetailServiceOptions {
  environment?: Environment | string;
  appId: string;
  secretKey: string;
  defaultDealerCode?: string;
  defaultBodId?: string;
  tokenStorage?: ITokenStorage;
  authApiVersion?: string;
  resourceApiVersion?: string;
}

export interface RepairOrderQueryParams {
  dealerCode?: string;
  bodId?: string;
  companyName?: string;
  lastModifiedDateTime?: string;
  lastName?: string;
  lastUpdateStartDateTime?: string;
  lastUpdateEndDateTime?: string;
  pageLimit?: number;
  pageOffset?: number;
  pageToken?: string;
  repairOrderStartDate?: string;
  repairOrderEndDate?: string;
  repairOrderStartOpenDate?: string;
  repairOrderEndOpenDate?: string;
  repairOrderStartClosedDate?: string;
  repairOrderEndClosedDate?: string;
  status?: 'closed' | 'open';
}

export interface RepairOrderHeaders extends AxiosHeaders {
  'x-dealer-code': string;
  'x-bod-id'?: string;
}

export interface ApiHeaders extends RepairOrderHeaders {
  Authorization: string;
}

export interface RepairOrder {
  documentId?: string;
  lastUpdateDateTime?: string;
  alternateTransportation?: string;
  repairOrderNumber?: string;
  repairOrderAlternateId?: string;
  repairOrderParties?: RepairOrderParty[];
  repairOrderVehicleLineItem?: RepairOrderVehicleLineItem;
  repairOrderOpenedDate?: string;
  repairOrderCompletedDate?: string;
  repairOrderOpenedDateTime?: string;
  repairOrderCompletedDateTime?: string;
  repairOrderInvoiceDate?: string;
  repairOrderWhenFinished?: string;
  checkInTime?: string;
  totalCustomerPayBillingHours?: number;
  totalWarrantyPayBillingHours?: number;
  inDistanceMeasure?: number;
  outDistanceMeasure?: number;
  legacyPromisedTime?: string;
  orderNotes?: string[];
  orderInternalNotes?: string[];
  departmentType?: 'Body' | 'Contract' | 'QuickLube' | 'Service' | 'Other';
  departmentCode?: string;
  departmentTypeDescription?: string;
  rentLoanerNotes?: string[];
  serviceComponents?: ServiceComponent[];
  sublet?: Sublet[];
  laborRateAmount?: number;
  price?: Price[];
  tax?: Tax[];
  repairOrderStatus?: string;
  jobCountNumeric?: number;
  laborAllowanceHoursNumeric?: number;
  laborActualHoursNumeric?: number;
  repairOrderPriorityCode?: string;
  vehiclePickupDateTime?: string;
  customerAppointmentNumber?: string;
  promisedRepairCompletionDateTime?: string;
  vehicleHatNumber?: string;
  appointmentType?: 'A' | 'I' | 'P' | 'S' | 'W' | 'U';
  appointmentScheduledDateTime?: string;
  additionalWorkRequestedDateTime?: string;
  repairOrderInvoiceDateTime?: string;
  dateAppointmentInitiated?: string;
  job?: Job[];
}

export interface RepairOrderParty {
  partyType?:
    | 'DriverParty'
    | 'OwnerParty'
    | 'ServiceAdvisorParty'
    | 'ServiceTechnicianParty'
    | 'BillingParty';
  customerTypeCode?: 'Business' | 'Person';
  specialRemarksDescription?: string;
  businessTypeCode?: string;
  companyName?: string;
  primaryContact?: Contact;
  address?: Address[];
  doingBusinessAsName?: string;
  legalClassificationCode?: string;
  inceptionDateTime?: string;
  idList?: IdList[];
  givenName?: string;
  middleName?: string;
  familyName?: string;
  title?: string;
  salutation?: string;
  nameSuffix?: string;
  maritalStatusCode?: 'M' | 'O' | 'S' | 'U';
  genderCode?: 'F' | 'M' | 'N' | 'O';
  birthDate?: string;
  preferredName?: string;
  language?: string;
  driverLicense?: DriverLicense;
  contactMethodTypeCode?: string;
  communication?: Communication[];
  privacy?: Privacy;
  specifiedOccupationTitle?: string;
  notes?: string[];
  customerInformationRewardsCard?: RewardsCard[];
  partyActionEvent?: ActionEvent[];
}

export interface RepairOrderVehicleLineItem {
  vehicle?: Vehicle;
  originalSoldDate?: string;
  deliveryDistanceMeasure?: number;
  vehicleDemoIndicator?: boolean;
  vehicleStockNumber?: string;
  fleetVehicleId?: string;
  serviceContract?: ServiceContract[];
  vehicleStatusCode?: string;
  vehicleStatusDate?: string;
}

export interface Vehicle {
  model?: string;
  modelCode?: string;
  modelYear: number;
  modelDescription?: string;
  make?: string;
  saleClassCode?: string;
  saleClassDescription?: string;
  condition?: string;
  vehicleNotes?: string[];
  trimCode?: string;
  doorsQuantityNumeric?: number;
  bodyStyle?: string;
  transmissionCode?: string;
  transmissionTypeName?: string;
  colorGroup?: ColorGroup[];
  vehicleClassCode?: string;
  fuelTypeCode?: string;
  driveTrain?: string;
  driveTypeCode?: string;
  vehiclePassengersNumeric?: number;
  engineCylindersNumeric?: number;
  engineGeneralDescription?: string;
  engineDetailedDescription?: string;
  doorKeyNumber?: string;
  ignitionKeyNumber?: string;
  vehicleId?: string;
  manufacturerName?: string;
  vehicleWeightMeasure?: number;
  modelClass?: string;
  seriesCode?: string;
  vehicleDescription?: string;
  wheelBaseMeasure?: number;
  certificationIssuerName?: string;
  certificationValue?: string;
  certificationDate?: string;
  actualOdometer?: number;
  payloadCapacityWeightMeasure?: number;
  interiorDescription?: string;
  licenseNumber?: string;
  registrationStateProvince?: string;
  option?: VehicleOption[];
  inServiceDate?: string;
  rfIdTag?: string;
}

export interface ColorGroup {
  colorItemCode:
    | 'Carpet'
    | 'Deck'
    | 'Engine'
    | 'Exterior'
    | 'ExteriorSecondary'
    | 'Hull'
    | 'Interior'
    | 'Seat'
    | 'Top'
    | 'Trailer';
  manufacturerColorCode?: string;
  colorDescription?: string;
  colorName?: string;
}

export interface VehicleOption {
  optionId?: string;
  optionTypeCode?: string;
  optionShortDescription?: string;
  optionName?: string;
  manufacturerName?: string;
  optionNotes?: string[];
  taxable?: boolean;
  optionPricing?: OptionPricing[];
}

export interface OptionPricing {
  priceCode: 'Cost' | 'MSRP' | 'TotalPrice';
  chargeAmount: number;
}

export interface ServiceContract {
  contractCompanyName?: string;
  contractEffectiveDate?: string;
  contractId?: string;
  contractPlanCode?: string;
  contractPlanDescription?: string;
  contractStartDate?: string;
  contractExpirationDate?: string;
  contractStartDistanceMeasure?: number;
  contractTermDistanceMeasure?: number;
  contractType?:
    | 'Aftermarket'
    | 'Dent'
    | 'Maintenance'
    | 'Manufacturer'
    | 'Service'
    | 'Warranty';
  termMeasure?: number;
  contractDeductibleAmount?: number;
  totalContractAmount?: number;
}

export interface Job {
  jobNumber: number;
  operationId?: string;
  operationName?: string;
  operationDescription?: string;
  codesAndCommentsExpanded?: CodesAndComments;
  diagnostics?: Diagnostic[];
  serviceParts?: ServicePart[];
  serviceLabor?: ServiceLabor[];
  warrantyClaim?: WarrantyClaim[];
  hazmatIndicator?: boolean;
  addOnRepairIndicator?: boolean;
  jobLaborRateAmount?: number;
  pricing?: JobPricing[];
  laborAllowanceHoursNumeric?: number;
  laborActualHoursNumeric?: number;
  jobGoodwillIndicator?: boolean;
  repeatRepairIndicator?: boolean;
  jobStatusCode?: string;
  jobType?:
    | 'Any'
    | 'Campaign'
    | 'CustomerPay'
    | 'DealerPrep'
    | 'ExtendedWarranty'
    | 'Internal'
    | 'NVI'
    | 'QuickLube'
    | 'ServiceContract'
    | 'Warranty';
  jobSubType?: string;
  originCode?: string;
  rentLoaner?: RentLoaner[];
  serviceCampaign?: ServiceCampaign[];
  serviceComponents?: JobServiceComponent[];
  tax?: JobTax[];
  towedInIndicator?: boolean;
  jobCompletionDate?: string;
  technicianStartsJobSignInDateTime?: string;
  technicianFinishesJobSignOutDateTime?: string;
}

export interface CodesAndComments {
  causeDescription?: string;
  complaintCode?: string;
  complaintDescription?: string;
  correctionDescription?: string;
  technicianNotes?: string[];
  miscellaneousNotes?: string[];
  declined?: boolean;
  jobDenialCode?: string;
  jobDenialDescription?: string;
  complaintCodeTypeString?: string;
  defectCode?: string;
  defectCodeDescription?: string;
  causalPartIndicator?: boolean;
}

export interface Diagnostic {
  diagnosticCodes?: string[];
  symptomCode?: string;
  failureCode?: string;
}

export interface ServicePart {
  partId?: string;
  itemId?: string;
  itemIdDescription?: string;
  itemQuantity?: number;
  groupNumberCode?: number;
  laborOperationId?: string;
  pricing?: ServicePartPricing[];
  partSourceCode?: string;
  tax?: Tax[];
}

export interface ServicePartPricing {
  priceCode:
    | 'DiscountAmount'
    | 'Other'
    | 'TotalCost'
    | 'TotalPrice'
    | 'UnitCoreCost'
    | 'UnitCorePrice'
    | 'UnitCost'
    | 'UnitPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface ServiceLabor {
  laborOperationId?: string;
  serviceTechnicianIds?: string[];
  laborOperationIdTypeCode?: string;
  laborOperationDescription?: string;
  laborAllowanceHoursNumeric?: number;
  laborAdditionalHoursNumeric?: number;
  laborOperationQuantityNumeric?: number;
  laborRateLevel?: string;
  laborRateAmount?: number;
  pricing?: ServiceLaborPricing[];
  tax?: Tax[];
  laborActualHoursNumeric?: number;
  laborOperationPolicyCode?: string;
  laborNarrative?: string[];
  sublet?: ServiceLaborSublet[];
  completionDateTime?: string;
}

export interface ServiceLaborPricing {
  priceCode:
    | 'Cost'
    | 'DiscountAmount'
    | 'EstimatedAmount'
    | 'Labor'
    | 'PartsPrice'
    | 'TotalCost'
    | 'TotalPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface ServiceLaborSublet {
  pricing: SubletPricing[];
  tax?: SubletTax[];
  authorizationNumber?: string;
  subletCode: string;
  subletWorkDescription?: string;
  subletInvoiceNumber?: string;
  laborOperation?: string;
  laborRateAmount?: number;
  diagnostics?: Diagnostic[];
  rentLoanerDaysOut?: number;
  subletId?: string;
  subletLineNumber?: number;
}

export interface SubletPricing {
  priceCode: 'TotalCost' | 'TotalPrice';
  chargeAmount: number;
  priceDescription?: string;
  taxType?: string;
}

export interface SubletTax extends Tax {
  taxRate?: number;
}

export interface WarrantyClaim {
  claimNumber?: string;
  claimTypeString?: string;
  defectCode?: string;
  itemId?: string;
  sparePartDate?: string;
  sparePartDistanceMeasure?: number;
  claimCategoryString?: string[];
  authorizationCode?: string[];
  pricing?: WarrantyClaimPricing[];
  tax?: WarrantyClaimTax[];
  warrantyClaimDeductible?: WarrantyClaimDeductible[];
}

export interface WarrantyClaimPricing {
  priceCode: string;
  chargeAmount: number;
  priceDescription?: string;
}

export interface WarrantyClaimTax {
  taxTypeCode: string;
  taxAmount: number;
  totalTaxableAmount?: number;
  nonTaxableAmount?: number;
}

export interface WarrantyClaimDeductible {
  deductibleTypeString?: string;
  deductibleAmount?: number;
}

export interface RentLoaner {
  vehicleId?: string;
  licenseNumber?: string;
  rentDaysQuantityNumeric?: number;
  rentOutDate?: string;
  rentInDate?: string;
  rentNotes?: string[];
  rentLoanerInvoiceNumber?: string;
  pricing?: RentLoanerPricing[];
  outDistanceMeasure?: number;
  inDistanceMeasure?: number;
}

export interface RentLoanerPricing {
  priceCode:
    | 'Cost'
    | 'Price'
    | 'TotalCost'
    | 'TotalPrice'
    | 'UnitCost'
    | 'UnitPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface ServiceCampaign {
  campaignNumber?: string;
  campaignDispositionCode?: string;
}

export interface JobServiceComponent {
  componentId?: string;
  componentTypeCode:
    | 'Core'
    | 'Freight'
    | 'GasOilGrease'
    | 'Labor'
    | 'Miscellaneous'
    | 'Other'
    | 'PaintMaterials'
    | 'Parts'
    | 'ShopSupplies'
    | 'Travel';
  componentTypeCodeDescription?: string;
  serviceCode?: string;
  serviceDescription?: string;
  itemQuantity?: number;
  pricing?: JobServiceComponentPricing[];
}

export interface JobServiceComponentPricing {
  priceCode:
    | 'Miscellaneous'
    | 'TotalCost'
    | 'TotalPrice'
    | 'UnitCost'
    | 'UnitPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface ServiceComponent {
  componentTypeCode:
    | 'Core'
    | 'Freight'
    | 'GasOilGrease'
    | 'HazardousMaterials'
    | 'Labor'
    | 'Miscellaneous'
    | 'Other'
    | 'PaintMaterials'
    | 'Parts'
    | 'ShopSupplies'
    | 'Travel';
  pricing?: ServiceComponentPricing[];
}

export interface ServiceComponentPricing {
  priceCode:
    | 'Miscellaneous'
    | 'TotalCost'
    | 'TotalPrice'
    | 'UnitCost'
    | 'UnitPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface Sublet {
  pricing: SubletRootPricing[];
  subletCode: string;
  subletWorkDescription?: string;
  subletInvoiceNumber?: string;
  providerName?: string;
}

export interface SubletRootPricing {
  priceCode: 'Cost' | 'Price' | 'TotalCost' | 'TotalPrice';
  chargeAmount: number;
  priceDescription?: string;
}

export interface Price {
  priceCode: string;
  chargeAmount: number;
  priceDescription?: string;
  taxType?: string;
}

export interface JobPricing {
  priceCode: string;
  chargeAmount: number;
  priceDescription?: string;
}

export interface Tax {
  taxTypeCode: string;
  taxDescription?: string;
  taxAmount: number;
  taxExemptIndicator?: boolean;
}

export interface JobTax {
  taxTypeCode: string;
  taxAmount: number;
}

export interface Contact {
  idList?: IdList[];
  jobTitle?: string;
  typeCode?: string;
  personName?: string;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  title?: string;
  salutation?: string;
  nameSuffix?: string;
  maritalStatusCode?: 'M' | 'O' | 'S' | 'U';
  genderCode?: 'F' | 'M' | 'N' | 'O';
  birthDate?: string;
  preferredName?: string;
  language?: string;
  driverLicense?: DriverLicense;
  address?: Address[];
  specifiedOccupationTitle?: string;
  contactMethodTypeCode?: string;
  communication?: Communication[];
  privacy?: Privacy;
}

export interface DriverLicense {
  licenseNumber?: string;
  licenseState?: string;
  licenseExpiration?: string;
  licenseIssuedDate?: string;
}

export interface Address {
  addressId?: string;
  primaryIndicator?: boolean;
  addressType?:
    | 'Billing'
    | 'Garage'
    | 'Mail'
    | 'Other'
    | 'Previous'
    | 'Residence'
    | 'Shipping'
    | 'Work';
  lineOne?: string;
  lineTwo?: string;
  lineThree?: string;
  lineFour?: string;
  cityName?: string;
  countryId?: string;
  postCode?: string;
  stateOrProvinceCountrySubDivisionId?: string;
  countyCountrySubDivision?: string;
  privacy?: PrivacyItem[];
}

export interface Communication {
  emailAddress?: string;
  primaryIndicator?: boolean;
  channelType: 'Email' | 'Phone';
  channelCode: 'Cell' | 'Home' | 'Other' | 'Personal' | 'SMS' | 'Work';
  channelCodeDescription?: string;
  completeNumber?: string;
  extensionNumber?: number;
  privacy?: PrivacyItem[];
}

export interface IdList {
  id: string;
  typeId: 'DMSId' | 'OEMId' | 'Other' | 'ThirdPartyId';
}

export interface Privacy {
  call?: PrivacyItem[];
  email?: PrivacyItem[];
  mail?: PrivacyItem[];
  text?: PrivacyItem[];
}

export interface PrivacyItem {
  okToContact: boolean;
  consentType?: 'Expressed' | 'Implied';
  contactingParty?: 'Dealer' | 'OEM' | 'ThirdParty';
  startDateTime?: string;
  endDateTime?: string;
}

export interface RewardsCard {
  cardType:
    | 'AMEX'
    | 'Discover'
    | 'GmCards'
    | 'MasterCard'
    | 'NA'
    | 'Other'
    | 'Visa';
  cardNumber?: string;
}

export interface ActionEvent {
  eventId?: string;
  eventDescription?: string;
  eventOccurrenceDateTime?: string;
}

export interface RepairOrderResponse {
  repairOrderNumber?: string;
  repairOrderAlternateId?: string;
  customerId?: string;
  status?: number;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: unknown;
}

export type Source =
  | 'automate'
  | 'autosoft'
  | 'dealertrack'
  | 'dominion'
  | 'pbs'
  | 'quorum'
  | 'tekion'
  | 'cdk';

export enum Environment {
  QA = 'https://exchange-qa.motiveintegrator.com',
  STAGING = 'https://exchange-staging.motiveintegrator.com',
  PRODUCTION = 'https://exchange.motiveintegrator.com',
}

@Injectable()
export class MotiveRetailService {
  private readonly logger = new Logger(MotiveRetailService.name);

  private baseUrl = Environment.PRODUCTION;
  private appId?: string;
  private secretKey?: string;
  private defaultDealerCode?: string;
  private defaultBodId?: string;

  // API version configuration
  private authApiVersion = 'v1';
  private resourceApiVersion = 'v2';

  // OAuth token management
  private tokenStorage?: ITokenStorage;
  private memoryTokenCache?: TokenCache;
  private tokenRefreshPromise?: Promise<string>;
  private readonly TOKEN_REFRESH_BUFFER = 300; // 5 minutes in seconds
  private readonly TOKEN_STORAGE_KEY = 'motive-retail:oauth-token';

  constructor(
    private readonly httpService: HttpService,
    @Optional()
    @Inject('MOTIVE_RETAIL_OPTIONS')
    options?: MotiveRetailServiceOptions,
  ) {
    // Auto-configure if options are provided
    if (options) {
      this.configure(options);
    }
  }

  /**
   * Configure the API client
   */
  public configure(config: MotiveRetailServiceOptions): void {
    if (config.environment) {
      this.baseUrl =
        Environment[config.environment.toUpperCase()] || config.environment;
    }

    this.appId = config.appId;

    this.secretKey = config.secretKey;

    this.defaultDealerCode = config.defaultDealerCode;

    this.defaultBodId = config.defaultBodId;

    this.tokenStorage = config.tokenStorage;

    // Configure API versions with defaults
    if (config.authApiVersion) {
      this.authApiVersion = config.authApiVersion;
    }

    if (config.resourceApiVersion) {
      this.resourceApiVersion = config.resourceApiVersion;
    }

    this.logger.log(
      `Motive Retail service configured for environment: ${config.environment || 'production'} (auth: ${this.authApiVersion}, resources: ${this.resourceApiVersion})`,
    );
  }

  /**
   * Build authenticated headers with Bearer token
   */
  private async buildAuthenticatedHeaders(
    dealerCode?: string,
    headers: Partial<RepairOrderHeaders> = {},
  ): Promise<ApiHeaders> {
    // Get OAuth access token with its type
    const { token, tokenType } = await this.getTokenWithType();

    // Build headers with Authorization token using dynamic token type
    const mergedHeaders: Partial<ApiHeaders> = {
      Authorization: `${tokenType} ${token}`,
      ...headers,
    };

    // Use provided dealer code, fall back to default if not provided
    if (dealerCode) {
      mergedHeaders['x-dealer-code'] = dealerCode;
    } else if (!mergedHeaders['x-dealer-code'] && this.defaultDealerCode) {
      mergedHeaders['x-dealer-code'] = this.defaultDealerCode;
    }

    // Use default BOD ID if not explicitly provided
    if (!mergedHeaders['x-bod-id'] && this.defaultBodId) {
      mergedHeaders['x-bod-id'] = this.defaultBodId;
    }

    // Validate required headers
    if (!mergedHeaders['x-dealer-code']) {
      throw new HttpException(
        'Dealer code is required. Provide it as a parameter or in configure() method call.',
        HttpStatus.BAD_REQUEST,
      );
    }

    return mergedHeaders as ApiHeaders;
  }

  private buildUrl(path: string, version: string): string {
    return `${this.baseUrl}/${version}${path}`;
  }

  /**
   * Acquire a new OAuth token from the /authorize/token endpoint
   */
  private async acquireToken(): Promise<OAuthTokenResponse> {
    const startTime = Date.now();

    if (!this.appId || !this.secretKey) {
      throw new HttpException(
        'API credentials not configured. Call configure() method first.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const tokenUrl = this.buildUrl('/authorize/token', this.authApiVersion);

    this.logger.log('Acquiring new OAuth token from Motive Retail API...');

    this.logger.debug(`Token URL: ${tokenUrl}`);

    this.logger.debug(`Client ID: ${this.appId}`);

    try {
      const params = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.appId,
        client_secret: this.secretKey,
      });

      this.logger.debug(`Request body: ${params.toString()}`);

      const response = await firstValueFrom(
        this.httpService.post<OAuthTokenResponse>(tokenUrl, params, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }),
      );

      const duration = Date.now() - startTime;

      this.logger.log(
        `OAuth token acquired successfully in ${duration}ms, expires in ${response.data.expires_in}s`,
      );

      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;

      this.logger.error(
        `Failed to acquire OAuth token: ${axiosError.message}`,
        axiosError.stack,
      );

      if (axiosError.response) {
        this.logger.error('API Response Details:', {
          status: axiosError.response.status,
          statusText: axiosError.response.statusText,
          data: axiosError.response.data,
          headers: axiosError.response.headers,
        });
      }

      throw new HttpException(
        'Failed to acquire OAuth token from Motive Retail',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  /**
   * Load token from storage (Redis or memory)
   */
  private async loadTokenFromStorage(): Promise<TokenCache | null> {
    try {
      // Try to load from Redis storage first
      if (this.tokenStorage) {
        const tokenData = await this.tokenStorage.get(this.TOKEN_STORAGE_KEY);

        if (tokenData) {
          const cache: TokenCache = JSON.parse(tokenData);

          cache.expiresAt = new Date(cache.expiresAt);

          cache.issuedAt = new Date(cache.issuedAt);

          // Backward compatibility: default to Bearer for legacy tokens
          if (!cache.tokenType) {
            cache.tokenType = 'Bearer';

            this.logger.warn(
              'Legacy token without tokenType, defaulting to Bearer',
            );
          }

          this.logger.log('Token loaded from Redis storage');

          return cache;
        }
      }

      // Fallback to memory cache
      if (this.memoryTokenCache) {
        this.logger.log('Token loaded from memory cache');

        return this.memoryTokenCache;
      }

      this.logger.log('No cached token found');

      return null;
    } catch (error) {
      this.logger.error(
        `Failed to load token from storage: ${(error as Error).message}`,
      );

      return this.memoryTokenCache || null;
    }
  }

  /**
   * Save token to storage (Redis and memory)
   */
  private async saveTokenToStorage(
    tokenData: OAuthTokenResponse,
  ): Promise<void> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + tokenData.expires_in * 1000);

    const cache: TokenCache = {
      token: tokenData.access_token,
      tokenType: tokenData.token_type,
      expiresAt,
      issuedAt: now,
    };

    // Always save to memory cache
    this.memoryTokenCache = cache;

    // Try to save to Redis storage
    if (this.tokenStorage) {
      try {
        await this.tokenStorage.set(
          this.TOKEN_STORAGE_KEY,
          JSON.stringify(cache),
          tokenData.expires_in,
        );

        this.logger.log('Token saved to Redis storage');
      } catch (error) {
        this.logger.error(
          `Failed to save token to Redis: ${(error as Error).message}`,
        );
        // Continue - memory cache is still available
      }
    }
  }

  /**
   * Check if token is valid (not expired with buffer)
   */
  private isTokenValid(cache: TokenCache): boolean {
    const now = Date.now();
    const expiresAt = cache.expiresAt.getTime();
    const bufferMs = this.TOKEN_REFRESH_BUFFER * 1000;

    return expiresAt - now > bufferMs;
  }

  /**
   * Clear token cache (both Redis and memory)
   */
  private async clearTokenCache(): Promise<void> {
    this.memoryTokenCache = undefined;

    if (this.tokenStorage) {
      try {
        await this.tokenStorage.delete(this.TOKEN_STORAGE_KEY);

        this.logger.log('Token cache cleared');
      } catch (error) {
        this.logger.error(
          `Failed to clear token from Redis: ${(error as Error).message}`,
        );
      }
    }
  }

  /**
   * Get access token (from cache or acquire new)
   * Handles concurrent requests with promise deduplication
   */
  private async getAccessToken(): Promise<string> {
    // If token refresh is already in progress, wait for it
    if (this.tokenRefreshPromise) {
      this.logger.log('Token refresh in progress, waiting...');

      return this.tokenRefreshPromise;
    }

    // Check for cached token
    const cachedToken = await this.loadTokenFromStorage();

    if (cachedToken && this.isTokenValid(cachedToken)) {
      this.logger.log('Using cached OAuth token');

      return cachedToken.token;
    }

    // Need to acquire new token
    this.logger.log(
      cachedToken
        ? 'Cached token expired, refreshing...'
        : 'No cached token, acquiring new one...',
    );

    // Start token refresh with deduplication
    this.tokenRefreshPromise = (async (): Promise<string> => {
      try {
        const tokenData = await this.acquireToken();

        await this.saveTokenToStorage(tokenData);

        return tokenData.access_token;
      } finally {
        this.tokenRefreshPromise = undefined;
      }
    })();

    return this.tokenRefreshPromise;
  }

  /**
   * Get access token with its type from cache
   * Returns both token and token_type for header construction
   */
  private async getTokenWithType(): Promise<{
    token: string;
    tokenType: string;
  }> {
    // Reuse existing token acquisition logic
    await this.getAccessToken();

    // Load from cache to get tokenType
    const cachedToken = await this.loadTokenFromStorage();

    if (!cachedToken) {
      throw new HttpException(
        'Failed to retrieve cached token after acquisition',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      token: cachedToken.token,
      tokenType: cachedToken.tokenType,
    };
  }

  private handleError(error: AxiosError): never {
    if (error.response) {
      this.logger.error(
        `API request failed with status ${error.response.status}: ${JSON.stringify(error.response.data)}`,
      );

      const { status, data } = error.response;

      throw new HttpException(
        (data as { message?: string })?.message || 'API request failed',
        status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    this.logger.error(`Network error occurred: ${error.message}`, error.stack);

    throw new HttpException(
      'Network error occurred',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }

  /**
   * Handle errors with automatic retry on 401 Unauthorized
   * Clears token cache and retries request once with fresh token
   */
  private async handleErrorWithRetry<T>(
    error: AxiosError,
    retryFn: () => Promise<T>,
  ): Promise<T> {
    // Check if error is 401 Unauthorized
    if (error.response?.status === 401) {
      this.logger.warn(
        'Received 401 Unauthorized, clearing token cache and retrying...',
      );

      // Clear token cache to force fresh token acquisition
      await this.clearTokenCache();

      // Retry the request once
      try {
        return await retryFn();
      } catch (retryError) {
        this.logger.error(
          'Retry failed after token refresh',
          (retryError as Error).stack,
        );

        this.handleError(retryError as AxiosError);
      }
    }

    // For non-401 errors, use standard error handling
    this.handleError(error);
  }

  /**
   * Retrieve repair orders with optional query parameters
   */
  public async getRepairOrders(
    source: Source,
    dealerCode?: string,
    params?: RepairOrderQueryParams,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrder[]>> {
    const url = this.buildUrl(
      `/repairorder/${source}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.get<RepairOrder[]>(url, {
          headers: apiHeaders,
          params,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.getRepairOrders(source, dealerCode, params, headers),
      );
    }
  }

  /**
   * Create a new repair order
   */
  public async createRepairOrder(
    source: Source,
    dealerCode: string | undefined,
    repairOrder: RepairOrder,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrderResponse>> {
    const url = this.buildUrl(
      `/repairorder/${source}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.post<RepairOrderResponse>(url, repairOrder, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.createRepairOrder(source, dealerCode, repairOrder, headers),
      );
    }
  }

  /**
   * Retrieve a repair order by repair order number
   */
  public async getRepairOrderByNumber(
    source: Source,
    roNum: number,
    dealerCode?: string,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrder>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roNum/${roNum}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.get<RepairOrder>(url, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.getRepairOrderByNumber(source, roNum, dealerCode, headers),
      );
    }
  }

  /**
   * Update a repair order by repair order number (POST)
   */
  public async updateRepairOrderByNumber(
    source: Source,
    roNum: number,
    dealerCode: string | undefined,
    repairOrder: Partial<RepairOrder>,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrderResponse>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roNum/${roNum}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.post<RepairOrderResponse>(url, repairOrder, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.updateRepairOrderByNumber(
          source,
          roNum,
          dealerCode,
          repairOrder,
          headers,
        ),
      );
    }
  }

  /**
   * Patch a repair order by repair order number
   */
  public async patchRepairOrderByNumber(
    source: Source,
    roNum: number,
    dealerCode: string | undefined,
    repairOrder: Partial<RepairOrder>,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrderResponse>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roNum/${roNum}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.patch<RepairOrderResponse>(url, repairOrder, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.patchRepairOrderByNumber(
          source,
          roNum,
          dealerCode,
          repairOrder,
          headers,
        ),
      );
    }
  }

  /**
   * Retrieve a repair order by alternate ID
   */
  public async getRepairOrderByAlternateId(
    source: Source,
    roAlternateId: string,
    dealerCode?: string,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrder>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roAlternateId/${roAlternateId}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.get<RepairOrder>(url, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.getRepairOrderByAlternateId(
          source,
          roAlternateId,
          dealerCode,
          headers,
        ),
      );
    }
  }

  /**
   * Update a repair order by alternate ID (POST)
   */
  public async updateRepairOrderByAlternateId(
    source: Source,
    roAlternateId: string,
    dealerCode: string | undefined,
    repairOrder: Partial<RepairOrder>,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrderResponse>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roAlternateId/${roAlternateId}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.post<RepairOrderResponse>(url, repairOrder, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.updateRepairOrderByAlternateId(
          source,
          roAlternateId,
          dealerCode,
          repairOrder,
          headers,
        ),
      );
    }
  }

  /**
   * Patch a repair order by alternate ID
   */
  public async patchRepairOrderByAlternateId(
    source: Source,
    roAlternateId: string,
    dealerCode: string | undefined,
    repairOrder: Partial<RepairOrder>,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrderResponse>> {
    const url = this.buildUrl(
      `/repairorder/${source}/roAlternateId/${roAlternateId}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.patch<RepairOrderResponse>(url, repairOrder, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.patchRepairOrderByAlternateId(
          source,
          roAlternateId,
          dealerCode,
          repairOrder,
          headers,
        ),
      );
    }
  }

  /**
   * Retrieve a repair order by VIN
   */
  public async getRepairOrderByVin(
    source: Source,
    vehicleId: string,
    dealerCode?: string,
    headers?: Partial<RepairOrderHeaders>,
  ): Promise<ApiResponse<RepairOrder>> {
    const url = this.buildUrl(
      `/repairorder/${source}/vin/${vehicleId}`,
      this.resourceApiVersion,
    );
    const apiHeaders = await this.buildAuthenticatedHeaders(
      dealerCode,
      headers,
    );

    try {
      const response = await firstValueFrom(
        this.httpService.get<RepairOrder>(url, {
          headers: apiHeaders,
        }),
      );

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        config: response.config,
      };
    } catch (error) {
      return this.handleErrorWithRetry(error as AxiosError, () =>
        this.getRepairOrderByVin(source, vehicleId, dealerCode, headers),
      );
    }
  }
}
