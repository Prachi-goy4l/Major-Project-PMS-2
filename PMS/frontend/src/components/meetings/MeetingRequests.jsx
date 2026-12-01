export default function MeetingRequests({
    loaded,
    relevantRequests,
    reviewingId,
    canReviewRequest,
    reviewRequest
}) {
    if (!loaded) {
        return <div className="empty-state">Loading meeting requests...</div>;
    }

    if (!relevantRequests.length) {
        return (
            <div className="empty-state">
                <i className="fa-regular fa-comments"></i>
                <p>No meeting requests to display.</p>
            </div>
        );
    }

    return relevantRequests.map((request) => {
        const status = String(request.status || "pending").toLowerCase();
        const canReview = canReviewRequest(request) && status === "pending";

        return (
            <article className="request-card" key={request.id}>
                <h3>{request.title || "Meeting Request"}</h3>
                <p><strong>From:</strong> {request.requesterName || request.requesterEmail || "Employee"}</p>
                <p><strong>Project:</strong> {request.projectName || request.project || "Project"}</p>
                <p>{request.agenda || request.reason || ""}</p>
                {request.preferredDate
                    ? <p><strong>Preferred date:</strong> {request.preferredDate}</p>
                    : null}
                {request.preferredTime
                    ? <p><strong>Preferred time:</strong> {request.preferredTime}</p>
                    : null}
                <p>
                    <strong>Status:</strong>{" "}
                    <span className={`meeting-status ${status}`}>{status}</span>
                </p>
                {canReview ? (
                    <div className="request-actions">
                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={reviewingId === String(request.id)}
                            onClick={() => reviewRequest(request.id, "approved")}
                        >
                            Approve
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={reviewingId === String(request.id)}
                            onClick={() => reviewRequest(request.id, "rejected")}
                        >
                            Reject
                        </button>
                    </div>
                ) : null}
            </article>
        );
    });
}
