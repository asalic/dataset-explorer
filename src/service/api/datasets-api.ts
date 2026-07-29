import { EndpointBuilder } from "@reduxjs/toolkit/query";
import { api } from "./api";
import { GetExternalDatasetsSubfoldersT, type GetDatasetCreationStatusT, type GetLicensesT, type GetUpgradableDatasetsT, type PostDatasetT } from "./datasets-api-types";
import { BASE_URL_API, call, generateError } from "./common-api";
import type UpgradableDataset from "../../model/UpgradableDataset";
import type DatasetCreationStatus from "../../model/DatasetCreationStatus";
import type License from "../../model/License";
import type DatasetCreated from "../../model/data/datasets/dataset/DatasetCreated";
import config from "../config";
import UrlFactory from "../UrlFactory";

export const datasetsApi = api.injectEndpoints({
    endpoints: (build: EndpointBuilder<any, any, any>) => ({


        postDataset: build.mutation<DatasetCreated, PostDatasetT>({
            queryFn: async (args: PostDatasetT) => {
                try {
                    const headers = new Map();
                    headers.set("Authorization", "Bearer " + args.token);
                    const data = await call("POST", `${BASE_URL_API}/datasets`, headers,
                        args.formData, "text", args.qParams);
                    return { data };
                } catch (error) { return { error: generateError(error) }; }

            },
            invalidatesTags: ["Dataset"],
        }),

        getUpgradableDatasets: build.query<UpgradableDataset[], GetUpgradableDatasetsT>({
            keepUnusedDataFor: 0,
            queryFn: async ({ token, project }: GetUpgradableDatasetsT) => {
                try {
                    const headers = new Map();
                    headers.set("Authorization", "Bearer " + token);
                    return {
                        data: await call("GET",
                            `${BASE_URL_API}/upgradableDatasets`, headers,
                            null, "text", { project }) as UpgradableDataset[]
                    };
                } catch (error) { return { error: generateError(error) }; }

            },
        }),

        getDatasetCreationStatus: build.query<DatasetCreationStatus, GetDatasetCreationStatusT>({
            keepUnusedDataFor: 0,
            queryFn: async ({ token, id }: GetDatasetCreationStatusT) => {
                try {
                    const headers = new Map();
                    if (token) {
                        headers.set("Authorization", "Bearer " + token);
                    } else {
                        return { error: generateError("Invalid token.") }
                    }
                    return {
                        data: await call("GET",
                            `${BASE_URL_API}/datasets/${id}/creationStatus`, headers,
                            null, "text", null) as DatasetCreationStatus
                    };
                } catch (error) { return { error: generateError(error) }; }

            },
        }),

        getLicenses: build.query<Array<License>, GetLicensesT>({
            queryFn: async ({ token }: GetLicensesT) => {
                try {
                    const headers = new Map();
                    if (token) {
                        headers.set("Authorization", "Bearer " + token);
                    } else {
                        return { error: generateError("Invalid token.") }
                    }
                    return {
                        data: await call("GET",
                            `${BASE_URL_API}/licenses`, headers,
                            null, "text", null) as Array<License>
                    };
                } catch (error) { return { error: generateError(error) }; }

            },
        }),

        getExternalDatasetsSubfolders: build.query<string[], GetExternalDatasetsSubfoldersT>({
            query: ({ token }) => ({
                url: config.datasetService.api + UrlFactory.externalDatasetsSubfolders(),
                headers: { "Authorization": `Bearer ${token}` }
            }),
            providesTags: ["ExternalDatasetsSubfolders"],
        }),

    }),
});

export const {
    usePostDatasetMutation,
    useGetDatasetCreationStatusQuery,
    useGetUpgradableDatasetsQuery,
    useLazyGetUpgradableDatasetsQuery,
    useLazyGetExternalDatasetsSubfoldersQuery,
    useGetLicensesQuery
} = datasetsApi;

