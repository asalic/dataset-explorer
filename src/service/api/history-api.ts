import { EndpointBuilder } from "@reduxjs/toolkit/query";
import {api} from "./api";
import ItemPage from "../../model/ItemPage";
import TracingSummary from "../../model/TracingSummary";
import { GetTracingSummaryPage } from "./history-api-types";
import config from "../config";
import UrlFactory from "../UrlFactory";

export const historyApi = api.injectEndpoints({
  endpoints: (build: EndpointBuilder<any, any, any>) => ({

     getHistoryPage: build.query<ItemPage<TracingSummary>, GetTracingSummaryPage>({
        query: ({token, qParams, singleDataId, singleDataType}: GetTracingSummaryPage) => ({
            url: config.datasetService.api + UrlFactory.tracingPage(singleDataId, singleDataType, qParams),
            headers: {"Authorization": `Bearer ${token}`}
        }),
        providesTags: ["TracingSummary"],
    })

  }),
});

export const {
    useGetHistoryPageQuery

} = historyApi;