import type { ObservationContract } from "./observations.ts";
import type { ProvenanceContract } from "./provenance.ts";
export type ConnectorKind = "FIXTURE" | "OFFICIAL_SOURCE";
export type SourceDescriptor = Readonly<{ connectorId: string; kind: ConnectorKind; sourceOrganization: string; datasetTitle: string; sourceUrl: string; licenseName: string; licenseUrl: string | null }>;
export type ConnectorEnvelope<TRaw> = Readonly<{ externalId: string; contentHash: string; payload: TRaw; fetchedAt: string }>;
export interface IndexSourceConnector<TRaw> { readonly descriptor: SourceDescriptor; fetch(): Promise<readonly ConnectorEnvelope<TRaw>[]>; normalize(record: ConnectorEnvelope<TRaw>): ObservationContract; validate(observation: ObservationContract): readonly string[]; version(record: ConnectorEnvelope<TRaw>, provenance: ProvenanceContract): string; }
export function connectorCanPublish(descriptor: SourceDescriptor, errors: readonly string[]) { return descriptor.kind === "OFFICIAL_SOURCE" && Boolean(descriptor.licenseName) && errors.length === 0; }
