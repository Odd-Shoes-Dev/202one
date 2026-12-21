import LoginForm from './LoginForm'
import brand from '@/app/components/Nav.module.css'
import styles from './login.module.css'

export const metadata = { title: 'Sign in | 202One Studio', robots: { index: false } }

export default function LoginPage() {
  return (
    <main className={styles.main}>
      <div className={styles.photo} />
      <section className={styles.card}>
        <div className={brand.logo}>202<span>One</span><small>STUDIO</small></div>
        <h1>Studio admin</h1>
        <LoginForm />
      </section>
    </main>
  )
}
