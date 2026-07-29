import TransferType from "./TransferType";

export default interface Transfer {

    type: TransferType;
    id: string;
    creationTime: string;
    datasetId?: string;
    destinationNode?: string;
    originNode?: string;
    originDatasetId?: string;
}