import { useMemo, useState } from 'react';
import { ActionSelectMenu, SearchInput } from '../../components/index.js';

export function ResourceLinkingTab({
  accounts = [],
  parents = [],
  students = [],
  parentLinks = [],
  onOpenResourceModal,
  onDetachPrimary,
  onOpenLinkParent,
  onDetachChild,
  onGoToAccounts
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'linked' | 'unlinked' | 'family'
  const [search, setSearch] = useState('');

  const activeAccounts = useMemo(
    () => accounts.filter(acc => acc.del_flg !== 'Y'),
    [accounts]
  );

  const hasPrimaryLink = acc => Boolean(acc.teacher_id || acc.student_id || acc.parent_id);

  const linkedCount = useMemo(
    () => activeAccounts.filter(hasPrimaryLink).length,
    [activeAccounts]
  );

  const unlinkedCount = useMemo(
    () => activeAccounts.filter(acc => !hasPrimaryLink(acc) && acc.role !== 'admin').length,
    [activeAccounts]
  );

  // Merge API parent-links with fallback from accounts/students so links display even before server restart
  const effectiveParentLinks = useMemo(() => {
    if (Array.isArray(parentLinks) && parentLinks.length > 0) {
      return parentLinks;
    }
    const map = new Map();
    for (const acc of activeAccounts) {
      if (acc.parent_id && Array.isArray(acc.children)) {
        const parentObj = parents.find(p => p.id === acc.parent_id);
        for (const ch of acc.children) {
          const key = `${acc.parent_id}_${ch.student_id}`;
          map.set(key, {
            id: ch.id || key,
            parent_id: acc.parent_id,
            parent_name: parentObj?.name || acc.name || acc.parent_id,
            parent_phone: parentObj?.phone || '',
            student_id: ch.student_id,
            student_name: ch.student_name || ch.student_id,
            student_cls: ch.cls || '',
            relationship: ch.relationship || 'Guardian',
            is_primary: Boolean(ch.is_primary)
          });
        }
      }
    }
    for (const st of students) {
      if (st.guardian) {
        const key = `${st.guardian}_${st.id}`;
        if (!map.has(key)) {
          const parentObj = parents.find(p => p.id === st.guardian);
          map.set(key, {
            id: key,
            parent_id: st.guardian,
            parent_name: parentObj?.name || st.guardian,
            parent_phone: parentObj?.phone || '',
            student_id: st.id,
            student_name: st.name,
            student_cls: st.cls || '',
            relationship: 'Primary Guardian',
            is_primary: true
          });
        }
      }
    }
    return Array.from(map.values());
  }, [parentLinks, activeAccounts, parents, students]);

  const query = search.trim().toLowerCase();

  const filteredAccounts = useMemo(() => {
    return activeAccounts.filter(acc => {
      const isLinked = hasPrimaryLink(acc);
      if (filter === 'linked' && !isLinked) return false;
      if (filter === 'unlinked' && (isLinked || acc.role === 'admin')) return false;
      if (!query) return true;
      const linkedName = acc.linkedDetails?.name || '';
      const linkedId = acc.teacher_id || acc.student_id || acc.parent_id || '';
      return [acc.username, acc.name, acc.role, linkedName, linkedId]
        .some(val => String(val || '').toLowerCase().includes(query));
    });
  }, [activeAccounts, filter, query]);

  const parentGroups = useMemo(() => {
    const byParent = new Map();
    for (const p of parents) {
      byParent.set(p.id, {
        parentId: p.id,
        parentName: p.name,
        phone: p.phone || '',
        email: p.email || '',
        account: activeAccounts.find(a => a.parent_id === p.id) || null,
        children: []
      });
    }
    for (const link of effectiveParentLinks) {
      if (!byParent.has(link.parent_id)) {
        byParent.set(link.parent_id, {
          parentId: link.parent_id,
          parentName: link.parent_name || link.parent_id,
          phone: link.parent_phone || '',
          email: '',
          account: activeAccounts.find(a => a.parent_id === link.parent_id) || null,
          children: []
        });
      }
      byParent.get(link.parent_id).children.push(link);
    }

    const list = Array.from(byParent.values());
    if (!query) return list;
    return list.filter(g => {
      const childMatch = g.children.some(c =>
        [c.student_name, c.student_id, c.student_cls, c.relationship]
          .some(v => String(v || '').toLowerCase().includes(query))
      );
      return childMatch || [g.parentId, g.parentName, g.phone, g.account?.username]
        .some(v => String(v || '').toLowerCase().includes(query));
    });
  }, [parents, effectiveParentLinks, activeAccounts, query]);

  const showAccountsSection = filter !== 'family';
  const showFamilySection = filter === 'all' || filter === 'family';

  return (
    <div className="linking-module">
      <div className="head account-page-heading" style={{ marginBottom: 16 }}>
        <div>
          <h2>Resource & Family Linking</h2>
          <small className="muted">
            Connect user logins to Student, Teacher, or Parent profiles and manage parent–child relationships
          </small>
        </div>
        <div className="account-page-actions">
          <button
            type="button"
            className="btn pr"
            onClick={() => onOpenLinkParent('')}
          >
            + Link parent to child
          </button>
          <button
            type="button"
            className="btn"
            onClick={onGoToAccounts}
          >
            User Accounts
          </button>
        </div>
      </div>

      <div className="account-summary-grid">
        <button
          type="button"
          className={`account-summary-card ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          <span>Total accounts</span>
          <strong>{activeAccounts.length}</strong>
        </button>
        <button
          type="button"
          className={`account-summary-card ${filter === 'linked' ? 'active' : ''}`}
          onClick={() => setFilter('linked')}
        >
          <span>Linked profiles</span>
          <strong>{linkedCount}</strong>
        </button>
        <button
          type="button"
          className={`account-summary-card ${filter === 'unlinked' ? 'active' : ''}`}
          onClick={() => setFilter('unlinked')}
        >
          <span>Unlinked accounts</span>
          <strong>{unlinkedCount}</strong>
        </button>
        <button
          type="button"
          className={`account-summary-card ${filter === 'family' ? 'active' : ''}`}
          onClick={() => setFilter('family')}
        >
          <span>Parent–child links</span>
          <strong>{effectiveParentLinks.length}</strong>
        </button>
      </div>

      <div className="linking-toolbar">
        <div className="account-filter-tabs" aria-label="Filter resource links">
          <button
            type="button"
            className={`account-filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({activeAccounts.length})
          </button>
          <button
            type="button"
            className={`account-filter-button ${filter === 'linked' ? 'active' : ''}`}
            onClick={() => setFilter('linked')}
          >
            Linked ({linkedCount})
          </button>
          <button
            type="button"
            className={`account-filter-button ${filter === 'unlinked' ? 'active' : ''}`}
            onClick={() => setFilter('unlinked')}
          >
            Unlinked ({unlinkedCount})
          </button>
          <button
            type="button"
            className={`account-filter-button ${filter === 'family' ? 'active' : ''}`}
            onClick={() => setFilter('family')}
          >
            Parent–Child ({effectiveParentLinks.length})
          </button>
        </div>
        <SearchInput
          value={search}
          onChange={e => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Search user, profile ID, child..."
          ariaLabel="Search resource links"
          wrapperStyle={{ width: 270, maxWidth: '100%' }}
        />
      </div>

      {showAccountsSection && (
        <div className="linking-section">
          <div className="linking-section-head">
            <div>
              <h3>Account to Profile Links</h3>
              <small className="muted">Bind each user login to its Student, Teacher, or Parent record</small>
            </div>
          </div>
          <div className="tw">
            <table className="rt">
              <thead>
                <tr>
                  <th>User Account</th>
                  <th>Role</th>
                  <th>Linked Profile</th>
                  <th>Link Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--mu)' }}>
                      No accounts match the current filter.
                    </td>
                  </tr>
                ) : filteredAccounts.map(acc => {
                  const isLinked = hasPrimaryLink(acc);
                  const parentObj = acc.parent_id ? parents.find(p => p.id === acc.parent_id) : null;
                  const childCount = acc.parent_id
                    ? effectiveParentLinks.filter(l => l.parent_id === acc.parent_id).length
                    : 0;

                  return (
                    <tr key={acc.id}>
                      <td data-l="User Account">
                        <div>
                          <strong>{acc.name || acc.username}</strong>
                          <div className="muted" style={{ fontSize: '0.78rem' }}>@{acc.username}</div>
                        </div>
                      </td>
                      <td data-l="Role">
                        <span className="link-role-pill">{acc.role}</span>
                      </td>
                      <td data-l="Linked Profile">
                        {acc.teacher_id ? (
                          <div className="link-entity-chip tone-teacher">
                            <span>👨‍🏫 Teacher: <strong>{acc.linkedDetails?.name || acc.teacher_id}</strong></span>
                            <code>{acc.teacher_id}</code>
                          </div>
                        ) : acc.student_id ? (
                          <div className="link-entity-chip tone-student">
                            <span>🎓 Student: <strong>{acc.linkedDetails?.name || acc.student_id}</strong></span>
                            <code>{acc.student_id}{acc.linkedDetails?.cls ? ` · ${acc.linkedDetails.cls}` : ''}</code>
                          </div>
                        ) : acc.parent_id ? (
                          <div className="link-entity-chip tone-parent">
                            <span>👪 Parent: <strong>{parentObj?.name || acc.name || acc.parent_id}</strong></span>
                            <code>{acc.parent_id} · {childCount} child{childCount === 1 ? '' : 'ren'}</code>
                          </div>
                        ) : (
                          <span className="link-empty-pill">Not linked</span>
                        )}
                      </td>
                      <td data-l="Link Status">
                        {isLinked ? (
                          <span className="bd g">Linked</span>
                        ) : acc.role === 'admin' ? (
                          <span className="bd">Admin (No Profile)</span>
                        ) : (
                          <span className="bd y">Unlinked</span>
                        )}
                      </td>
                      <td className="act" data-l="Actions">
                        <ActionSelectMenu
                          placeholder="--- Select ---"
                          header={`@${acc.username}`}
                          ariaLabel={`Linking actions for @${acc.username}`}
                          items={[
                            {
                              key: 'manage',
                              label: isLinked ? 'Change Link' : 'Link Profile',
                              icon: 'edit',
                              tone: 'edit',
                              onClick: () => onOpenResourceModal(acc)
                            },
                            ...(acc.role === 'parent' || acc.parent_id
                              ? [
                                  {
                                    key: 'link_child',
                                    label: 'Link Child',
                                    icon: 'parents',
                                    tone: 'primary',
                                    onClick: () => onOpenLinkParent(acc.parent_id || '')
                                  }
                                ]
                              : []),
                            ...(isLinked
                              ? [
                                  { divider: true },
                                  {
                                    key: 'detach',
                                    label: 'Detach Profile',
                                    icon: 'disable',
                                    tone: 'danger',
                                    onClick: () => onDetachPrimary(acc)
                                  }
                                ]
                              : [])
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showFamilySection && (
        <div className="linking-section" style={{ marginTop: showAccountsSection ? 22 : 0 }}>
          <div className="linking-section-head">
            <div>
              <h3>Parent & Child Family Links</h3>
              <small className="muted">View and detach student–guardian relationships directly per parent</small>
            </div>
          </div>
          <div className="tw">
            <table className="rt">
              <thead>
                <tr>
                  <th>Parent / Guardian</th>
                  <th>User Login</th>
                  <th>Linked Children</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {parentGroups.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--mu)' }}>
                      No parent profiles match the current search.
                    </td>
                  </tr>
                ) : parentGroups.map(group => (
                  <tr key={group.parentId}>
                    <td data-l="Parent">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{group.parentName}</strong>
                        <code className="link-id-code">{group.parentId}</code>
                      </div>
                      {group.phone && (
                        <div className="muted" style={{ fontSize: '0.78rem' }}>{group.phone}</div>
                      )}
                    </td>
                    <td data-l="User Login">
                      {group.account ? (
                        <span className="bd g">@{group.account.username}</span>
                      ) : (
                        <span className="link-empty-pill">No login linked</span>
                      )}
                    </td>
                    <td data-l="Linked Children">
                      {group.children.length === 0 ? (
                        <span className="link-empty-pill">No children linked</span>
                      ) : (
                        <div className="link-children-list">
                          {group.children.map(child => (
                            <span key={`${group.parentId}_${child.student_id}`} className="link-child-chip">
                              <span>
                                🎓 <strong>{child.student_name || child.student_id}</strong>
                                {' '}({child.student_id}{child.student_cls ? ` · ${child.student_cls}` : ''})
                                {child.relationship ? ` · ${child.relationship}` : ''}
                              </span>
                              <button
                                type="button"
                                className="link-child-remove"
                                title={`Detach ${child.student_name || child.student_id} from ${group.parentName}`}
                                aria-label={`Detach ${child.student_name || child.student_id}`}
                                onClick={() => onDetachChild(group.parentId, child.student_id, child.student_name)}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="act" data-l="Actions">
                      <button
                        type="button"
                        className="act-pill act-pill-view"
                        onClick={() => onOpenLinkParent(group.parentId)}
                      >
                        <span>+ Link Child</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
