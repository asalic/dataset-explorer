import Transfer from "../../model/data/datasets/transfers/Transfer";

export interface GetDatasetTransfers {
    token: string;
}

export interface DeleteDatasetTransfer {
    token: string;
    id: string;
}

export interface PostDatasetTransfer {
    token: string;
    transfer: Transfer;
}