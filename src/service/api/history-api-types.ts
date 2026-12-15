import SingleDataType from "../../model/SingleDataType";
import UrlTags from "../../model/UrlTags";


export interface GetTracingSummaryPage {
  token: string  | null |undefined;
  qParams:  UrlTags;
  singleDataId: string;
  singleDataType: SingleDataType;

}