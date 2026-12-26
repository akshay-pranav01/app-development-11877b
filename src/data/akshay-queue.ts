import type { QueueItem } from '@/lib/engine/types'
import { spreadHours } from './spread'

/**
 * Akshay — Intern Engine 27'. 182 numbered tasks, 322.0h, Jan 1 → Apr 22, 2027.
 * Sample data shaped after the tracker spreadsheet; swap for the imported sheet later.
 */

export interface AkshayPhase {
  key: string
  label: string
  budget: number
  output: string
  gate?: string
  tasks: string[]
  fixed?: Record<number, number>
}

export const AKSHAY_PHASES: AkshayPhase[] = [
  {
    key: 'P1',
    label: 'Phase 1 · Foundations',
    budget: 60,
    output: 'Notes + flashcards in /foundations',
    fixed: { 0: 1 },
    tasks: [
      'Linux topics', 'Linux processes & signals', 'Filesystems & permissions', 'systemd & journald',
      'Bash scripting I', 'Bash scripting II', 'Networking: TCP/IP model', 'DNS deep dive',
      'HTTP/1.1 → HTTP/2', 'TLS handshake & certificates', 'Git internals', 'Git workflows & rebasing',
      'Go tour I', 'Go tour II', 'Go concurrency: goroutines', 'Go channels & select', 'Go error handling',
      'Go testing & table tests', 'Go HTTP server', 'Go JSON & encoding', 'Postgres basics',
      'SQL joins & indexes', 'Transactions & isolation levels', 'Postgres EXPLAIN plans',
      'Docker images & layers', 'Docker compose', 'Dockerfile hardening', 'Kubernetes primer',
      'K8s deployments & services', 'AWS IAM fundamentals', 'AWS VPC & subnets', 'AWS EC2 & auto scaling',
      'AWS S3 & lifecycle rules', 'Terraform basics', 'Terraform state & modules', 'CI/CD with GitHub Actions',
      'Observability: logs, metrics, traces', 'Prometheus & Grafana', 'Security basics: OWASP top 10',
      'Phase 1 recap & notes',
    ],
  },
  {
    key: 'P2',
    label: 'GATE 1 · hello-payments',
    budget: 15,
    output: 'Commit to hello-payments main',
    gate: 'GATE 1',
    tasks: [
      'Payments domain primer', 'hello-payments repo scaffold', 'Money type & currency rules',
      'Charges API skeleton', 'Postgres schema for charges', 'Idempotency keys v0', 'Webhook receiver',
      'Unit tests: charges', 'Dockerize hello-payments', 'Terraform: dev environment',
      'CI pipeline: lint + test', 'GATE 1 demo & write-up',
    ],
  },
  {
    key: 'P3',
    label: 'GATE 2 · FinPay + Resume v1',
    budget: 89,
    output: 'FinPay PR merged + ledger tests green',
    gate: 'GATE 2',
    tasks: [
      'FinPay architecture doc', 'Double-entry ledger design', 'Ledger schema & migrations',
      'Ledger posting service', 'Ledger invariant tests', 'Idempotency middleware', 'Idempotency storage & TTL',
      'Retry-safe transfers', 'Accounts API', 'Transfers API', 'Balance projections', 'Outbox pattern',
      'Event consumer (SQS)', 'Reconciliation job', 'Rate limiting', 'AuthN with JWT', 'AuthZ & scopes',
      'Audit log', 'Integration tests I', 'Integration tests II', 'Contract tests', 'Load test with k6',
      'Terraform: VPC & RDS', 'Terraform: ECS service', 'Terraform: secrets & KMS', 'CI/CD: build & push',
      'CI/CD: deploy stages', 'Blue/green deploy', 'Multi-AZ failover proof', 'Backups & restore drill',
      'Dashboards & alerts', 'SLOs & error budgets', 'Runbook v1', 'Security review & threat model',
      'Chaos test: DB failover', 'Docs: API reference', 'Docs: architecture diagrams', 'README & demo GIF',
      'FinPay polish I', 'FinPay polish II', 'GATE 2 ship review', 'Resume v1 draft',
      'Resume v1 review with mentor', 'Resume v1 final',
    ],
  },
  {
    key: 'P4',
    label: 'Light Apps · wave A',
    budget: 13,
    output: 'Tracker row per application (59A / 78O)',
    tasks: [
      'Target company list (59A / 78O)', 'Application tracker setup', 'Cover letter template',
      'Light apps batch 1', 'Light apps batch 2', 'Light apps batch 3', 'Light apps batch 4',
      'Light apps batch 5', 'Referral outreach batch 1', 'LinkedIn refresh',
    ],
  },
  {
    key: 'P5',
    label: 'P2 · PrivEsc Guard',
    budget: 18,
    output: 'privesc-guard release tag',
    tasks: [
      'PrivEsc Guard spec', 'Linux capability audit', 'SUID/SGID scanner', 'Sudoers rule parser',
      'Cron & PATH hijack checks', 'Kernel version risk map', 'eBPF exec monitor', 'Alert rules engine',
      'CLI & report output', 'Tests & fixtures', 'Packaging & release', 'PrivEsc Guard write-up (ship)',
    ],
  },
  {
    key: 'P6',
    label: 'Light Apps · wave B',
    budget: 8,
    output: 'Tracker rows + follow-ups sent',
    tasks: [
      'Light apps batch 6', 'Light apps batch 7', 'Light apps batch 8', 'Light apps batch 9',
      'Referral outreach batch 2', 'Mock interview: systems',
    ],
  },
  {
    key: 'P7',
    label: 'GATE 3 · Reliability Lab',
    budget: 18,
    output: 'Lab notebook + game-day postmortem',
    gate: 'GATE 3',
    tasks: [
      'Reliability Lab design', 'Fault injection harness', 'Latency injection', 'Dependency kill switch',
      'Circuit breaker demo', 'Retry/backoff experiments', 'Queue backpressure lab', 'Failover game day',
      'Postmortem template', 'Metrics notebook', 'Lab write-up', 'GATE 3 review',
    ],
  },
  {
    key: 'P8',
    label: 'Launch Kit',
    budget: 10,
    output: 'Launch Kit folder complete',
    tasks: [
      'Resume v2', 'Portfolio site refresh', 'Project one-pagers', 'Demo video: FinPay',
      'Demo video: PrivEsc Guard', 'Outreach scripts', 'Interview story bank (STAR)', 'Launch Kit checklist',
    ],
  },
  {
    key: 'P9',
    label: 'Full Apps · interview loop',
    budget: 91,
    output: 'Applications sent + practice log',
    tasks: [
      ...Array.from({ length: 12 }, (_, i) => `Full apps batch ${i + 1}`),
      ...Array.from({ length: 10 }, (_, i) => `DSA practice set ${i + 1}`),
      ...Array.from({ length: 8 }, (_, i) => `System design drill ${i + 1}`),
      ...Array.from({ length: 6 }, (_, i) => `Mock interview ${i + 1}`),
      'Offer prep & negotiation notes',
      'Engine wrap-up & retro',
    ],
  },
]

export function buildAkshayQueue(): QueueItem[] {
  const out: QueueItem[] = []
  let n = 0
  for (const phase of AKSHAY_PHASES) {
    const hours = spreadHours(phase.budget, phase.tasks.length, phase.fixed)
    phase.tasks.forEach((title, i) => {
      n++
      const num = String(n).padStart(3, '0')
      const isLast = i === phase.tasks.length - 1
      out.push({
        id: `A-${num}`,
        code: `#${num}`,
        title,
        hours: hours[i],
        group: phase.key,
        gate: phase.gate && isLast ? phase.gate : undefined,
        doneOn: n === 1 ? '2027-01-01' : null,
        note: phase.output,
      })
    })
  }
  return out
}

/** Tab 5 — ideas parked so they don't leak into the engine. */
export const AKSHAY_PARK_LIST = [
  { id: 'park-1', title: 'Rust rewrite of the ledger core', note: 'After internship offer' },
  { id: 'park-2', title: 'gRPC gateway for FinPay', note: 'Nice-to-have, not a gate' },
  { id: 'park-3', title: 'WebAuthn login for FinPay', note: 'Revisit in Launch Kit' },
  { id: 'park-4', title: 'Write a blog series on idempotency', note: 'Summer' },
  { id: 'park-5', title: 'CKA certification', note: 'Post Apr 22' },
  { id: 'park-6', title: 'Contribute to OpenTelemetry Go', note: 'Only if float > 40h' },
]

export const AKSHAY_CUT_ORDER = [
  'Reliability Lab',
  'PrivEsc Guard lite',
  'Light apps half days',
  'FinPay polish',
]

export const AKSHAY_NEVER_CUT = ['ledger', 'idempotency', 'tests', 'Terraform', 'CI/CD', 'failover proof']
