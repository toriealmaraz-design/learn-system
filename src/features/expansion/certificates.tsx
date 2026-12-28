import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { expansionCall, downloadFile } from '../../lib/expansion/client'
import { escapeHtml } from '../../lib/expansion/rules'
import { useProfile } from '../../lib/profile-context'
import './expansion.css'
type Certificate = { id: string; title: string; class_id: string; subject_id: string; score: number; issued_at: string }
export function CertificatesPage() {
  const { profile } = useProfile()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [selected, setSelected] = useState<Certificate | null>(null)
  const [message, setMessage] = useState('Loading certificates…')
  useEffect(() => {
    void expansionCall<{ certificates: Certificate[] }>('certificates').then(d => { setCertificates(d.certificates); setMessage(d.certificates.length ? '' : 'No verified certificates yet. A teacher-reviewed score of at least 70% and administrator verification are required.') }).catch(e => setMessage(e.message))
  }, [])
  function download(c: Certificate) {
    const values = [profile?.nickname ?? 'Learner', c.title, c.class_id, c.subject_id, c.id, new Date(c.issued_at).toLocaleDateString()].map(escapeHtml)
    const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Study Portal certificate</title><style>body{font:20px Georgia;color:#152346;text-align:center;margin:40px;padding:50px;border:8px double #c29839}h1{font-size:40px}@media print{body{margin:0}}</style><body><p>STUDY PORTAL</p><h1>Certificate of achievement</h1><h2>${values[0]}</h2><p>has successfully completed</p><h2>${values[1]}</h2><p>${values[2]} · ${values[3]} · ${c.score}%</p><p>Teacher reviewed and administrator verified</p><p>Issued ${values[5]}</p><small>Certificate ${values[4]} · Private record; not a public verification link.</small><p>Use your browser’s Print command to print or save as PDF.</p></body></html>`
    downloadFile(new Blob([html], { type: 'text/html;charset=utf-8' }), `study-certificate-${c.id}.html`)
  }
  return <div className="page expansion stack"><h1>Certificates</h1><ButtonLink to="/home" variant="secondary">Back to learning</ButtonLink>{message && <p role="status">{message}</p>}
    <div className="expansion__grid">{certificates.map(c => <Card className="stack" key={c.id}><h2>{c.title}</h2><p>{c.score}% · Verified {new Date(c.issued_at).toLocaleDateString()}</p><Button onClick={() => setSelected(c)}>View certificate</Button><Button variant="secondary" onClick={() => download(c)}>Download printable certificate</Button></Card>)}</div>
    {selected && <><article className="certificate"><p>STUDY PORTAL</p><h2>Certificate of achievement</h2><p className="certificate__name">{profile?.nickname}</p><p>has successfully completed</p><h3>{selected.title}</h3><p>{selected.class_id} · {selected.subject_id} · {selected.score}%</p><p>Teacher reviewed · Administrator verified</p><p>{new Date(selected.issued_at).toLocaleDateString()}</p><small>{selected.id}</small></article><Button onClick={() => window.print()}>Print / save as PDF</Button></>}
  </div>
}
