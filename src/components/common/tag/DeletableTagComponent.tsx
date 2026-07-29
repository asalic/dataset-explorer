
import TagComponent from "./TagComponent";
import ButtonDelete from "../ButtonDelete";

interface DeletableTagComponentProps {
    text: string;
    onDelete: Function;
    isClickable?: boolean | null | undefined;
}

export default function DeletableTagComponent({text, onDelete, isClickable}: DeletableTagComponentProps): JSX.Element {

    return <div className="d-flex flex-row bg-light" style={{ width: "fit-content"}}>
        <TagComponent text={text} isClickable={isClickable}/>
        <ButtonDelete onClick={() => onDelete()} title={`Remove tag '${text}'`} />
    </div>
}