package devPilot.backend.dto;

/**
 * Payload of the SSE {@code error} event.
 *
 * <p>A chat stream cannot report a failure with an HTTP status: by the time the
 * model is called the response is already committed as {@code text/event-stream}.
 * Without this event the browser only sees the connection drop, which it can
 * only render as a generic "message failed".
 */
public record StreamErrorResponse(String message) {
}
