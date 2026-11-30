export default function MeetingCalendar({
    calendarShown,
    calendarDate,
    meetings,
    meetingVisibleToUser,
    shiftMonth,
    setDateView
}) {
    function renderDays() {
        if (!calendarShown) return null;

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const numberOfDays = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        const eventDates = new Set(
            meetings.filter(meetingVisibleToUser).map((meeting) => meeting.date).filter(Boolean)
        );
        const cells = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push(<span className="calendar-empty" key={`empty-${i}`}></span>);
        }

        for (let day = 1; day <= numberOfDays; day++) {
            const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

            cells.push(
                <button
                    type="button"
                    key={date}
                    className={`calendar-day ${isToday ? "today" : ""} ${eventDates.has(date) ? "has-meeting" : ""}`}
                    data-date={date}
                    aria-label={date}
                    onClick={() => setDateView(date)}
                >
                    {day}
                </button>
            );
        }

        return cells;
    }

    return (
        <section className="panel">
            <h2>Meeting Calendar</h2>
            <div className="calendar-navigation">
                <button type="button" id="previousMonth" aria-label="Previous month" onClick={() => shiftMonth(-1)}>
                    <i className="fa-solid fa-chevron-left"></i>
                </button>
                <strong id="calendarMonth">
                    {calendarShown
                        ? calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })
                        : ""}
                </strong>
                <button type="button" id="nextMonth" aria-label="Next month" onClick={() => shiftMonth(1)}>
                    <i className="fa-solid fa-chevron-right"></i>
                </button>
            </div>
            <div className="calendar-weekdays">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span>
                <span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div id="calendarDays" className="calendar-days">{renderDays()}</div>
            <p className="calendar-help">
                Dots indicate scheduled meetings. Select a date to view its meetings.
            </p>
        </section>
    );
}
