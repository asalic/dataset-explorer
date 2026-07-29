import { MouseEventHandler } from "react";
import { Button } from "react-bootstrap"
import { FilePlusFill } from "react-bootstrap-icons";

interface ButtonNewProps {

    onClick: MouseEventHandler<HTMLButtonElement>;
    title?: string;
    disabled?: boolean;
    className?: string;
}

export default function ButtonNew({ onClick, title, disabled, className}: ButtonNewProps): JSX.Element {
    return <Button disabled={disabled} title={title} variant="link" className={`p-0 ${className ?? ""}`}
        onClick={onClick} >
        <FilePlusFill />
    </Button>

}