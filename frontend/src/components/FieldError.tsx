type Props = {
    id?: string;
    message?: string;
    className?: string;
};

/** An error under a field or form; renders nothing when there is no message. */
export function FieldError({ id, message, className = "" }: Props) {
    if (!message) return null;
    return (
        <p id={id} className={`error ${className}`} role="alert">
            {message}
        </p>
    );
}
