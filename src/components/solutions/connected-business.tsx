import styles from './solutions.module.css';

export function ConnectedBusiness({ applications }: { applications: string[] }) {
  return <figure className={styles.architecture} aria-label="Connected business architecture">
    <figcaption>Keep the software that works for you.<br /><strong>Make it work together.</strong></figcaption>
    <div className={styles.architectureLayer}>
      <p className={styles.layerLabel}>Existing business applications</p>
      <p className={styles.categories}>CRM · Accounting · Marketing · Operations · Documents</p>
      <ul className={styles.applicationNames}>{applications.map(name => <li key={name}>{name}</li>)}</ul>
    </div>
    <span className={styles.connector} aria-hidden="true">↓</span>
    <div className={`${styles.architectureLayer} ${styles.foundation}`}>
      <h3>Connected business architecture</h3>
      <ul>{['Shared business context', 'Application integrations', 'Identity and permissions', 'Custom applications', 'Workflow automation', 'Governed data access'].map(item => <li key={item}>{item}</li>)}</ul>
    </div>
    <span className={styles.connector} aria-hidden="true">↓</span>
    <div className={styles.architectureLayer}>
      <h3>Business intelligence and AI</h3>
      <ul>{['Unified reporting', 'Operational dashboards', 'AI assistants and agents', 'Exception monitoring', 'Business recommendations'].map(item => <li key={item}>{item}</li>)}</ul>
    </div>
    <span className={styles.connector} aria-hidden="true">↓</span>
    <p className={styles.connectedOutcome}>One connected business</p>
  </figure>;
}
