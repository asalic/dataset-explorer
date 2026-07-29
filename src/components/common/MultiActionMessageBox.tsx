import { useEffect, useState } from "react";
import { Alert } from "react-bootstrap";
import { Variant } from "react-bootstrap/esm/types";
import LoadingView from "./LoadingView";

export interface Message {
    message: string;
    type: "error" | "warning" | "info" | "success" | "loading";
    duration?: number;
}

export const DEFAULT_DURATION = 4000;

function getVariant(type: string): Variant {
    switch (type) {
        case "error": return "danger";
        case "warning": return "warning";
        case "info": return "info";
        case "success": return "success";
        default: return "dark";
    }
}

interface MultiActionMessageBoxProps {
    message: Message | null;
}

export default function MultiActionMessageBox({ message }: MultiActionMessageBoxProps): JSX.Element {

    const [show, setShow] = useState<boolean>(true);
    const durationMsg = message && message?.duration !== undefined ? message.duration : -1;

    useEffect(() => {
        setShow(true);
        if (durationMsg !== -1) {
            const timer = setTimeout(() => {
                setShow(false);
            }, durationMsg);

            return () => {
                clearTimeout(timer);
                setShow(true);
            }
        }
    }, [message, setShow, durationMsg]);

    return message !== null && show ? (
        message.type !== "loading" ?
            <Alert variant={getVariant(message.type)} dismissible onClose={() => setShow(false)}>{message.message}</Alert> : 
            <LoadingView fullMessage={message.message} />
        ) : <></>;
}