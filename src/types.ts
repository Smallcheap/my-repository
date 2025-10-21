// types.ts
export interface SSLCertificate {
  subject: { CN?: string; [key: string]: any; };
  issuer: { CN?: string; [key:string]: any; };
  issued: string;
  expires: string;
}
export interface SSLInfo {
  cert: SSLCertificate;
  versions: string[];
  cipher?: { name: string; bits: number; };
}
export interface OpenPort {
  port: number;
  transport: 'tcp' | 'udp';
  product: string | null;
  version: string | null;
  http?: any;
  ssl: SSLInfo | null;
}
export interface IpQueryResult {
  success: boolean;
  query: { ip: string; timestamp: string; };
  basicInfo: {
    country: string | null; countryCode: string | null; city: string | null;
    region: string | null; organization: string | null; isp: string | null;
    asn: string | null; hostnames: string[]; tags: string[];
  };
  vulnerabilities: { cve: string; link: string; }[];
  openPorts: OpenPort[];
  rawData: any;
}

export interface ShodanMatch {
  ip_str: string;
  port: number;
  org?: string;
  data: string;
  product?: string;
  version?: string;
  os?: string;
  hostnames?: string[];
  domains?: string[];
  location?: {
    country_name?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
  };
  timestamp?: string;
  cpe?: string[];
  tags?: string[];
  asn?: string;
  isp?: string;
  vulns?: { [cve: string]: any } | string[];
  http?: any;
  ssl?: any;
}

export interface ShodanSearchResult {
  success: boolean;
  matches: ShodanMatch[];
  total: number;
}

export interface AccountInfoResult {
  success: boolean;
  query_credits: number;
}
export interface DomainQueryResult {
  success: boolean;
  domain: string;
  tags: string[];
  subdomains: string[];
  data: {
      subdomain: string;
      type: string;
      value: string;
      ports?: number[];
  }[];
}
export interface MyIpResult {
  success: boolean;
  ip: string;
}
export interface GeoIpInfoResult {
  success: boolean;
  ip: string;
  location: {
      country: string;
      province: string;
      city: string;
      district: string;
      detail: string;
      lat: number;
      lng: number;
  };
}
export interface PrivacyCheckResult {
  apiIp: string;
  webRtcLocalIp: string | null;
  webRtcPublicIp: string | null;
  geoLocation: GeoIpInfoResult['location'] | null;
  isLeaking: boolean;
}
export interface GeoIpSbResult {
    organization: string;
    latitude: number;
    isp: string;
    continent_code: string;
    asn_organization: string;
    country: string;
    asn: number;
    country_code: string;
    offset: number;
    region: string;
    timezone: string;
    ip: string;
    longitude: number;
    city: string;
    region_code: string;
}

export interface WhoisStatus {
  status: string;
  url: string;
}

export interface WhoisResultData {
  registrar: string;
  creationDate: string;
  expirationDate: string;
  updatedDate: string;
  dnssec?: string;
  status: WhoisStatus[];
  nameServers: string[];
  registrantOrganization?: string;
  registrantCountry?: string;
  registrantPhone?: string;
  registrantEmail?: string;
  rawWhoisContent: string;
}

