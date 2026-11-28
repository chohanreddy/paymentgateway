import { useEffect, useState } from "react";
import { getEvent } from "../services/eventService";

export default function useEvent(eventId) {
  const [result, setResult] = useState({
    eventId: null,
    event: null,
    loading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;
    getEvent(eventId)
      .then((eventData) => {
        if (active) {
          setResult({
            eventId: String(eventId),
            event: eventData,
            loading: false,
            error: "",
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setResult({
            eventId: String(eventId),
            event: null,
            loading: false,
            error:
              requestError.response?.data?.message ||
              "Event details could not be loaded.",
          });
        }
      })

    return () => {
      active = false;
    };
  }, [eventId]);

  const isCurrentEvent = result.eventId === String(eventId);
  return {
    event: isCurrentEvent ? result.event : null,
    loading: !isCurrentEvent || result.loading,
    error: isCurrentEvent ? result.error : "",
  };
}
