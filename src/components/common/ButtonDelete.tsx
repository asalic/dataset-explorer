import { Button } from "react-bootstrap";
import { MouseEventHandler } from "react";
import { XCircleFill } from "react-bootstrap-icons";

interface ButtonDeleteProps {
    onClick: MouseEventHandler<HTMLButtonElement>;
    title?: string;
    disabled?: boolean;
    className?: string;
}


export default function ButtonDelete({ onClick, title, disabled, className}: ButtonDeleteProps): JSX.Element {
    return <Button disabled={disabled} size="sm" onClick={onClick} variant="link" 
        className={`p-0 ${className ?? ""}`}
        title={title}>
        <XCircleFill pointerEvents="none" className="text-danger"
        />
    </Button>

}