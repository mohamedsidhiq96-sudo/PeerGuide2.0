const TicketCard = ({ ticket, onClick }) => {
  const { status, title, details, credit } = ticket;

  return (
    <article className={`paper-ticket ticket-${status}`}>
      <small>{status === 'NEEDS A HAND' ? 'NEEDS A HAND' : status === 'CLAIMED' ? 'CLAIMED' : 'RESOLVED'}</small>
      <strong>{title}</strong>
      {credit && <span>{credit}</span>}
      {details && <span>{details}</span>}
    </article>
  );
};

export default TicketCard;