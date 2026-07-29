import { EndpointBuilder } from "@reduxjs/toolkit/query";
import { api } from "./api";
import UrlFactory from "../UrlFactory";
import type TransfersList from "../../model/data/datasets/transfers/TransfersList";
import { DeleteDatasetTransfer, PostDatasetTransfer, type GetDatasetTransfers } from "./datasets-transfer-api-types";
import config from "../../service/config";

export const datasetsTransfersApi = api.injectEndpoints({
  endpoints: (build: EndpointBuilder<any, any, any>) => ({
    getDatasetsTransfers: build.query<TransfersList, GetDatasetTransfers>({
      query: ({ token }) => ({
        url: config.datasetService.api + UrlFactory.datasetTransfers(),
        headers: { "Authorization": `Bearer ${token}` }
      }),
      providesTags: ["DatasetsTransfers"],
    }),
    deleteDatasetTransfer: build.mutation<null, DeleteDatasetTransfer>({
      query: ({ token, id }) => ({
        url: config.datasetService.api + UrlFactory.datasetTransfer(id),
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      }),
      invalidatesTags: ["DatasetsTransfers", "DatasetTransfer"],
    }),
    postDatasetTransfer: build.mutation<null, PostDatasetTransfer>({
      query: ({ token, transfer }) => ({
        url: config.datasetService.api + UrlFactory.datasetTransfers(),
        method: "POST",
        body: transfer,
        headers: { "Authorization": `Bearer ${token}` }
      }),
      invalidatesTags: ["DatasetsTransfers"],
    }),
  }),
});


export const {
  useGetDatasetsTransfersQuery,
  useDeleteDatasetTransferMutation,
  usePostDatasetTransferMutation

} = datasetsTransfersApi;


