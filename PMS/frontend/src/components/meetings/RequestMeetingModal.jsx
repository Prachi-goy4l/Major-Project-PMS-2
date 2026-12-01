export default function RequestMeetingModal({
    open,
    close,
    requestForm,
    requestField,
    permitted,
    permittedValue,
    projectId,
    projectName,
    requestProject,
    requestManager,
    requestManagerValue,
    nameOf,
    requestMessage,
    requestBusy,
    handleRequest
}) {
    return (
        <div className="modal" id="requestModal" hidden={!open} aria-hidden={open ? "false" : "true"}>
            <div className="modal-backdrop" onClick={close}></div>
            <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="requestModalTitle">
                <button type="button" className="modal-close" aria-label="Close" onClick={close}>
                    <i className="fa-solid fa-xmark"></i>
                </button>
                <h2 id="requestModalTitle">Request a Meeting</h2>
                <p className="muted">Send a meeting request to your project manager.</p>
                <form id="requestForm" onSubmit={handleRequest}>
                    <label className="field-label" htmlFor="requestProject">Project</label>
                    <select id="requestProject" required
                        value={permittedValue(requestForm.project)}
                        onChange={(event) => requestField("project", event.target.value)}>
                        <option value="">Choose a project</option>
                        {permitted.map((project) => (
                            <option key={projectId(project)} value={projectId(project)}>
                                {projectName(project)}
                            </option>
                        ))}
                    </select>

                    <label className="field-label" htmlFor="requestManager">Manager</label>
                    <select id="requestManager" required value={requestManagerValue} onChange={() => {}}>
                        {!requestProject ? (
                            <option value="">Select a project first</option>
                        ) : !requestManager ? (
                            <option value="">No manager found for this project</option>
                        ) : (
                            <option value={requestManagerValue}>{nameOf(requestManager)}</option>
                        )}
                    </select>

                    <label className="field-label" htmlFor="requestTitle">Meeting Subject</label>
                    <input type="text" id="requestTitle" required placeholder="Enter meeting subject"
                        value={requestForm.title}
                        onChange={(event) => requestField("title", event.target.value)} />

                    <label className="field-label" htmlFor="requestAgenda">Reason for Meeting</label>
                    <textarea id="requestAgenda" rows="4" required
                        placeholder="Explain why you need the meeting"
                        value={requestForm.agenda}
                        onChange={(event) => requestField("agenda", event.target.value)}></textarea>

                    <div className="form-row">
                        <div>
                            <label className="field-label" htmlFor="requestDate">Preferred Date</label>
                            <input type="date" id="requestDate" value={requestForm.date}
                                onChange={(event) => requestField("date", event.target.value)} />
                        </div>
                        <div>
                            <label className="field-label" htmlFor="requestTime">Preferred Time</label>
                            <input type="time" id="requestTime" value={requestForm.time}
                                onChange={(event) => requestField("time", event.target.value)} />
                        </div>
                    </div>

                    <p id="requestFormMessage"
                        className={`form-message${requestMessage && requestMessage.error ? " error" : ""}`}
                        role="alert" hidden={!requestMessage}>
                        {requestMessage ? requestMessage.text : ""}
                    </p>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={requestBusy}>
                            <i className="fa-regular fa-paper-plane"></i>
                            Send Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
