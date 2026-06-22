import { Link } from 'react-router-dom';
import { GROUPS, getMyGroup, setMyGroup, loadLocalGroup } from '../groups';
import { getSession } from '../auth';
import { ChevronRight, GroupsIcon } from '../icons';

export default function StudentGroups() {
  const session = getSession();
  const myGroup = getMyGroup();

  // Only show groups this device is allowed to see. Members have exactly one;
  // admins have all of them. Anyone without a session sees nothing.
  const visible = session
    ? GROUPS.filter((g) => session.groups.includes(g.id))
    : [];
  const isAdmin = session?.role === 'admin';

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">
        {isAdmin ? <>Manage <span className="accent">groups</span></> : <>Your <span className="accent">group</span></>}
      </h1>
      <p className="screen-sub">
        {isAdmin
          ? 'Open any group to read or post shared shlokas and notes.'
          : 'Shared shlokas and notes for your group.'}
      </p>

      {visible.length === 0 ? (
        <p className="empty-state">No group available.</p>
      ) : (
        <div className="card-list">
          {visible.map((g) => {
            const count = loadLocalGroup(g.id).length;
            const active = myGroup === g.id;
            return (
              <div key={g.id} className="big-card">
                <div className="bc-icon" style={{ background: 'var(--teal)', color: 'var(--teal-ink)' }}>
                  <GroupsIcon size={32} />
                </div>
                <div className="bc-text">
                  <div className="big-card-title">{g.name}</div>
                  <div className="big-card-sub">{count} shloka{count === 1 ? '' : 's'} shared</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {isAdmin && (
                    <button
                      className={'chip' + (active ? ' active' : '')}
                      onClick={() => { setMyGroup(g.id); window.location.reload(); }}
                    >
                      {active ? 'Active' : 'Set active'}
                    </button>
                  )}
                  <Link to={`/groups/${g.id}`} className="chip">
                    Open <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
