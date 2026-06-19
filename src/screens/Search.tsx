import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { searchShlokas } from '../data';
import { SearchLine } from '../icons';

export default function Search() {
  const [q, setQ] = useState('');
  const results = useMemo(() => searchShlokas(q), [q]);

  return (
    <div className="screen">
      <h1 className="screen-title">Search</h1>
      <p className="screen-sub">Find a verse by reference, Sanskrit, transliteration, or English.</p>

      <div className="search-wrap">
        <span className="search-ico"><SearchLine size={20} /></span>
        <input
          autoFocus
          aria-label="Search verses"
          placeholder='Try "karma", "BG 2.47", "Hari", or paste a word…'
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {q.trim() === '' ? (
        <p className="empty-state">Start typing to search.</p>
      ) : results.length === 0 ? (
        <p className="empty-state">No verses match “{q.trim()}”.<br/>Try a reference like “BG 2.47” or a keyword.</p>
      ) : (
        <ul className="shloka-list">
          {results.map((sh) => (
            <li key={sh.id}>
              <Link to={`/v/${sh.id}`} className="shloka-row">
                <span className="ref">
                  {sh.ref}
                  {sh.title && <span className="row-tag">{sh.title}</span>}
                </span>
                <span className="preview">{(sh.transliteration || sh.sanskrit || '').split('\n')[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
