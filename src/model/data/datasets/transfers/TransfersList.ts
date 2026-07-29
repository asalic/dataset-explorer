import type Transfer from "./Transfer";
import TransfersAllowedActions from "./TransfersAllowedActions";

export default interface TransfersList {

    list: Transfer[];
    allowedActionsForTheUser: TransfersAllowedActions[];
}