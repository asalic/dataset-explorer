import { Overlay, Popover } from "react-bootstrap";
import { FilePlusFill, XCircleFill } from "react-bootstrap-icons";

interface TransferActionsPopoverProps {
    show: boolean;
    setShow: Function;
    targetRef: React.RefObject<HTMLElement | null>;
}


export default function TransferActionsPopover({ show, setShow, targetRef  }: TransferActionsPopoverProps): JSX.Element {

  return <Overlay
            target={targetRef}
            show={show}
            placement="left"
            rootClose
            onHide={() => setShow(false)}
          >
            <Popover style={{ maxWidth: 300 }}>
              <Popover.Header as="h3" className="d-flex flex-row justify-content-between align-items-center">Actions         <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={() => setShow(false)}
        /></Popover.Header>
              <Popover.Body>
                <div
                  className="d-flex flex-wrap flex-column gap-1"
                >
                  <span><FilePlusFill className="text-primary"/> - Create new dataset from transfer</span>
                  <span><XCircleFill className="text-danger" /> - Remove transfer</span>
                </div>
              </Popover.Body>
            </Popover>
          </Overlay>;
}
