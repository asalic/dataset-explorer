import { useKeycloak } from "@react-keycloak/web";
import { useGetIndexOperationsQuery } from "../../../../service/api/general-api";
import INDEX_OPERATIONS from "../../../../model/IndexOperations";
import ErrorView from "../../../common/ErrorView";
import LoadingView from "../../../common/LoadingView";
import { Container, Table, Tabs, Tab, Button, Accordion, Form } from "react-bootstrap";
import Transfer from "../../../../model/data/datasets/transfers/Transfer";
import { useDeleteDatasetTransferMutation, useGetDatasetsTransfersQuery, usePostDatasetTransferMutation } from "../../../../service/api/datasets-transfers-api";
import TransferType from "../../../../model/data/datasets/transfers/TransferType";
import TransfersAllowedActions from "../../../../model/data/datasets/transfers/TransfersAllowedActions";
import ButtonDelete from "../../../common/ButtonDelete";
import Breadcrumbs from "../../../common/Breadcrumbs";
import { FormEvent, useEffect, useRef, useState } from "react";
import Util from "../../../../Util";
import { useNavigate, useSearchParams } from "react-router-dom";
import MultiActionMessageBox, { Message } from "../../../common/MultiActionMessageBox";
import config from "../../../../service/config";
import FormRequiredFieldInfo from "../../../common/FormRequiredFieldInfo";
import { useGetSingleDataPageQuery } from "../../../../service/api/singledata-api";
import SingleDataType from "../../../../model/SingleDataType";
import DatasetsAllowedActionsUser from "../../../../model/data/datasets/dataset/DatasetsAllowedActionsUser";
import UrlFactory from "../../../../service/UrlFactory";
import NewDatasetFromType from "../dataset/NewDatasetFromType";
import ButtonNew from "../../../common/ButtonNew";
import { PatchQuestion } from "react-bootstrap-icons";
import TransferActionsPopover from "./TransferActionsPopover";


const defaultValueTransformer = (value: string) => value;
const dateTimeTransformer = (value: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'long' })
  .format(Date.parse(value));

const dataseServiceBase = config.datasetService.api.substring(0, config.datasetService.api.length - "/api".length)
const endpointTransformer = (transferId: string) => <a href={`${dataseServiceBase}/transfer-${transferId}`}>{transferId}</a>
const COLS_SEND = [
  // { id: "id", name: "ID", width: 15, valueTransformer: defaultValueTransformer},
  { id: "creationTime", name: "Created at", width: 15, valueTransformer: dateTimeTransformer },
  { id: "datasetId", name: "Dataset ID", width: 15, valueTransformer: defaultValueTransformer },
  { id: "destinationNode", name: "Destination Node", width: 20, valueTransformer: defaultValueTransformer },
  { id: "id", name: "Endpoint", width: 15, valueTransformer: endpointTransformer },
  { id: "comments", name: "Comments", width: 35, valueTransformer: defaultValueTransformer }
]

const COLS_RECEIVE = [
  // { id: "id", name: "ID", width: 15, valueTransformer: defaultValueTransformer },
  { id: "creationTime", name: "Created at", width: 15, valueTransformer: dateTimeTransformer },
  { id: "originNode", name: "Origin Node", width: 15, valueTransformer: defaultValueTransformer },
  { id: "originDatasetId", name: "Origin Dataset ID", width: 20, valueTransformer: defaultValueTransformer },
  { id: "id", name: "Endpoint", width: 15, valueTransformer: endpointTransformer },
  { id: "comments", name: "Comments", width: 35, valueTransformer: defaultValueTransformer }

]

type Action = "delete" | "create" | "createExternal";

interface Column {
  id: string;
  name: string;
  valueTransformer: (value: string) => string | JSX.Element;
  width: number;
}

interface TransferTableProps {
  data: Transfer[];
  columns: Column[];
  delEntry?: (id: string) => void;
  createExternalDataset?: (transferId: string, originDatasetId: string, originNode: string) => void;
  deleteDisabled?: boolean;
  createExternalDatasetDisabled?: boolean;
}

function TransferTable({ data, columns, delEntry, createExternalDataset, deleteDisabled, createExternalDatasetDisabled }
    : TransferTableProps): JSX.Element {
    
    const [showActionsPopup, setShowActionsPopup] = useState<boolean>(false);
        const btnRef = useRef<HTMLButtonElement | null>(null);
    

  return <Table striped bordered hover>
    <thead>
      <tr>
        {
          columns.map((c, idx) => (
            <th key={idx} style={{ width: `${c.width}%` }}>{c.name}</th>
          ))
        }
        {
          (delEntry || createExternalDataset) && data.length > 0 ? <th key="-1">
            <div className="d-flex flex-row align-items-center">
              <span>Actions</span>
              <Button variant="link" ref={btnRef} onClick={() => setShowActionsPopup(!showActionsPopup)} >
                <PatchQuestion />
              </Button>
            </div>
            <TransferActionsPopover setShow={setShowActionsPopup} show={showActionsPopup} targetRef={btnRef} />
          </th> : null
        }
      </tr>
    </thead>

    <tbody>
      {
        data.length > 0
          ? <>{
            data.map((row, idx) => (
              <tr key={idx}>
                {
                  columns.map((col, idxc) => (
                    <td key={`${idx}-${idxc}`} >{col.valueTransformer((row as any)[col.id])}</td>
                  ))
                }
                {
                  delEntry || createExternalDataset ? <td key={`${idx}--1`} >
                    <div className="h-100 d-flex flex-row gap-2 align-items-center">
                    {
                      createExternalDataset ? 
                        <ButtonNew onClick={() => createExternalDataset(row.id, row.originDatasetId ?? "", row.originNode ?? "")} 
                          title="Create external dataset" disabled={createExternalDatasetDisabled} className="fs-4" />
                        : <></>
                    }
                    {
                      delEntry ? <ButtonDelete onClick={() => delEntry(row.id)} title="Remove transfer" 
                        disabled={deleteDisabled} className="fs-4"/> : <></>
                    }
                    </div>
                  </td>
                    : <></>
                }

              </tr>
            ))
          }</>
          : <tr>
            <td colSpan={columns.length} style={{ textAlign: "center", padding: "1rem" }}>
              No data available
            </td>
          </tr>
      }

    </tbody>
  </Table>
}

interface DatasetTransfersMainProps {

  keycloakReady: boolean;
}

export default function DatasetTransfersMain({ keycloakReady }: DatasetTransfersMainProps): JSX.Element {

  const { keycloak } = useKeycloak();
  const navigate = useNavigate();
  const getIndexOperationsState = useGetIndexOperationsQuery({ token: keycloak.token }, { skip: !keycloakReady });
  const getDatasetsTransfersState = useGetDatasetsTransfersQuery({ token: keycloak.token ?? "" }, { skip: !keycloakReady && keycloak.token !== undefined });
  const datasetsQueryState = useGetSingleDataPageQuery({
    token: keycloak.token,
    singleDataType: SingleDataType.DATASET,
    qParams: {
      skip: 0, limit: 0
    }
  },
    {
      skip: !keycloakReady || !keycloak.authenticated
    }
  );
  const deleteDatasetTransferState = useDeleteDatasetTransferMutation();
  const postDatasetTransferState = usePostDatasetTransferMutation();
  const [searchParams, setSearchParams] = useSearchParams("");
  const [msgVar, setMsgVar] = useState<Message | null>(null);
  const [lastAction, setLastAction] = useState<Action | null>(null)

  const type: string | null = searchParams.get("type") ?? TransferType.RECEIVE;

  useEffect(() => {
    if (lastAction === "create") {
      if (postDatasetTransferState[1].isLoading) {
        setMsgVar({
          message: "Creating transfer, please wait...", type: "loading"
        });
      } else if (postDatasetTransferState[1].isSuccess) {
        setMsgVar({
          message: "Transfer created successfully", type: "success"
        });
      } else if (postDatasetTransferState[1].isError) {
        setMsgVar({
          message: `Error creating transfer: ${Util.getError(postDatasetTransferState[1].error).message}`, type: "error"
        });
      } else {
        setMsgVar(null);
      }
    } else if (lastAction === "delete") {
      if (deleteDatasetTransferState[1].isLoading) {
        setMsgVar({
          message: "Deleting transfer, please wait...", type: "loading"
        });
      } else if (deleteDatasetTransferState[1].isSuccess) {
        setMsgVar({
          message: "Transfer deleted successfully", type: "success"
        });
      } else if (deleteDatasetTransferState[1].isError) {
        setMsgVar({
          message: `Error deleting transfer: ${Util.getError(deleteDatasetTransferState[1].error).message}`, type: "error"
        });
      } else {
        setMsgVar(null);
      }

    }
  }, [lastAction, postDatasetTransferState[1], deleteDatasetTransferState[1], setMsgVar])

  useEffect(() => {
    if (searchParams.get("type") === null) {
      Util.updSearchParams({ type: TransferType.RECEIVE }, searchParams, setSearchParams);
    }

  }, [type, setSearchParams, searchParams]);

  const delEntry = (id: string) => {
    setLastAction("delete");
    if (keycloak.token) {
      deleteDatasetTransferState[0]({
        token: keycloak.token,
        id
      });
    }
  }

  const createExternalDataset = (transferId: string, originDatasetId: string, originNode: string) => {
      navigate(UrlFactory.datasetNew({
        transferId,
        name: encodeURIComponent(`${originNode} - ${originDatasetId}`),
        provenance: encodeURIComponent(`From origin node '${originNode}', original dataset with ID '${originDatasetId}'`),
        type: Util.getEnumKeyByValue(NewDatasetFromType, NewDatasetFromType.TRANSFER) ?? "TRANSFER"
      }));

  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData: FormData = new FormData(e.target as HTMLFormElement);
    const transfer = Object.create(null);
    for (const pair of formData.entries()) {
      transfer[pair[0]] = pair[1];
    }
    setLastAction("create");

    if (keycloak.token) {
      postDatasetTransferState[0]({
        token: keycloak.token,
        transfer: transfer as Transfer
      });
    }

  }

  const formDisabled = postDatasetTransferState[1].isLoading || deleteDatasetTransferState[1].isLoading;
  const canDelEntry = getDatasetsTransfersState.data?.allowedActionsForTheUser.includes(TransfersAllowedActions.DELETE);
  const canCreateDataset = datasetsQueryState.data?.allowedActionsForTheUser.includes(DatasetsAllowedActionsUser.CREATE_EXTERNAL);
  if ((keycloakReady && !keycloak.authenticated) || getIndexOperationsState.data?.includes(INDEX_OPERATIONS.DATASET_TRANSFERS) === false) {
    return <ErrorView message="You are not authorized to access this page" />;
  } else if (!keycloakReady || getIndexOperationsState.isLoading || getDatasetsTransfersState.isLoading) {
    return <LoadingView fullMessage="Loading data, please wait..." />;
  } else if (getDatasetsTransfersState.isError) {
    return <ErrorView message={Util.getError(getDatasetsTransfersState.error).message} />;
  } else {
    return <Container fluid>
      <Breadcrumbs elems={[{ text: 'Datasets Transfers', link: "", active: true }]} className="mb-2" />
      <MultiActionMessageBox message={msgVar} />
      {/* {
        postDatasetTransferState[1].isSuccess ? 
      } */}
      {/* {
        deleteDatasetTransferState[1].isSuccess ? <Alert variant="success">Dataset transfer removed successfully.</Alert> : null
      }
      {
        deleteDatasetTransferState[1].isError
          ? <ErrorView message={`Error deleteting transfer: ${Util.getError(deleteDatasetTransferState[1].error).message}`} />
          : null
      }
      {
        postDatasetTransferState[1].isError
          ? <ErrorView message={`Error creating transfer: ${Util.getError(postDatasetTransferState[1].error).message}`} />
          : null
      }
      {
        postDatasetTransferState[1].isLoading ? <LoadingView fullMessage="Creating dataset transfer, please wait..." /> : null
      }
      {
        deleteDatasetTransferState[1].isLoading ? <LoadingView fullMessage="Deleting dataset transfer, please wait..." /> : null
      } */}
      <Tabs defaultActiveKey={type} className="mt-4" onSelect={(eventKey) => Util.updSearchParams({ type: eventKey }, searchParams, setSearchParams)}>
        <Tab eventKey={TransferType.SEND} title="Send">

          <Accordion className="my-2">
            <Accordion.Item eventKey="0">
              <Accordion.Header>Expand to create a Dataset Transfer</Accordion.Header>
              <Accordion.Body>
                <Form onSubmit={onSubmit} className="my-2 d-flex flex-row gap-4 align-items-center">
                  <input type="hidden" name="type" value={TransferType.SEND} readOnly={true} />
                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex flex-row">
                      <Form.Control placeholder="Dataset ID" name="datasetId" disabled={formDisabled}
                        className="w-auto" type="text" title="The ID of the dataset you want to send" />
                      <span className="text-danger ms-1">*</span>
                    </div>

                    <div className="d-flex flex-row">
                      <Form.Control placeholder="Destination Node" name="destinationNode" disabled={formDisabled}
                        className="w-auto" type="text" title="The destination node where you want to send the dataset to" />
                      <span className="text-danger ms-1">*</span>
                    </div>
                  </div>
                  <Form.Control as="textarea" rows={3} placeholder="Add comments" name="comments"
                    className="w-auto h-auto" title="Comments" disabled={formDisabled} />
                  <div className="d-flex flex-column">
                    <Button type="submit" title="Create a Dataset transfer of type Send" disabled={formDisabled}>Create</Button>
                    <FormRequiredFieldInfo />
                  </div>
                </Form>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          <TransferTable data={getDatasetsTransfersState.data?.list.filter(t => t.type === TransferType.SEND) ?? []}
            columns={COLS_SEND} delEntry={canDelEntry ? delEntry : undefined} deleteDisabled={formDisabled} />
        </Tab>
        <Tab eventKey={TransferType.RECEIVE} title="Receive">

          <Accordion className="my-2">
            <Accordion.Item eventKey="0">
              <Accordion.Header>Expand to create a Dataset Transfer</Accordion.Header>
              <Accordion.Body>
                <Form onSubmit={onSubmit} className="my-2 d-flex flex-row  gap-4 align-items-center">
                  <input type="hidden" name="type" value={TransferType.RECEIVE} readOnly={true} />

                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex flex-row">
                      <Form.Control placeholder="Origin dataset ID" name="originDatasetId" disabled={formDisabled}
                        className="w-auto" type="text" title="The ID on the origin node of the dataset you want to receive" />
                      <span className="text-danger ms-1">*</span>
                    </div>

                    <div className="d-flex flex-row">
                      <Form.Control placeholder="Origin node" name="originNode" className="w-auto" disabled={formDisabled}
                        type="text" title="The origin node of the dataset you want to receive" />
                      <span className="text-danger ms-1">*</span>
                    </div>
                  </div>
                  <Form.Control as="textarea" rows={3} placeholder="Add comments" name="comments"
                    className="w-auto h-auto" title="Comments" disabled={formDisabled} />

                  <div className="d-flex flex-column">
                    <Button type="submit" title="Create a Dataset transfer of type Receive" disabled={formDisabled}>Create</Button>
                    <FormRequiredFieldInfo />
                  </div>
                </Form>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
          <TransferTable data={getDatasetsTransfersState.data?.list.filter(t => t.type === TransferType.RECEIVE) ?? []}
            columns={COLS_RECEIVE} delEntry={canDelEntry ? delEntry : undefined} deleteDisabled={formDisabled} 
            createExternalDatasetDisabled={formDisabled}
            createExternalDataset={canCreateDataset ? createExternalDataset : undefined}/>
        </Tab>
      </Tabs>
    </Container>
  }

}