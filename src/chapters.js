// The career story below the experience disc, oldest first. Claims are from the resume,
// plus the ULIP journey, the TCS stack, the data lake and the wider Upstox work, which Meet added.
// figure is optional: a chapter without a number shows its headline instead.
export const chapters = [
  {
    id: 'tcs', company: 'TCS', years: '2019 – 2021', title: 'Modernizing banking software', time: 4500,
    figure: { value: 90, suffix: '%', label: 'more efficient daily reporting, with a portal I developed' },
    text: 'Modernized legacy applications and developed transactional microservices on a Royal Bank of Canada project.',
  },
  {
    id: 'sigmoid', company: 'Sigmoid', years: '2021 – 2022', title: 'Fuelled by big data',
    figure: { value: 40, suffix: '%', label: 'better data storage efficiency' },
    text: 'Designed a big data solution for a Goldman Sachs trading platform and helped build its data lake, cutting infrastructure costs by 30%.',
  },
  {
    id: 'upstox', company: 'Upstox', years: '2022 – 2023', title: 'Trading takes off',
    // Company total, from Upstox's press release of 20 August 2026 ("over 2 crore fully KYC-registered customers"):
    // https://assets.upstox.com/website/press-release/upstox-crosses-2-crore-customers-reinforcing-its-position-as-one-of-indias-most-trusted-investing-platforms.pdf
    figure: { value: 20, suffix: 'M+', label: 'registered customers across all of Upstox today' },
    text: 'Architected a trading backend for exchanges like NSE and BSE, and directed a mutual funds backend serving 5M+ customers. Also worked on pre-IPO, the F&O ticker and payments.',
  },
  {
    id: 'billdesk', company: 'BillDesk', years: '2023 – 2025', title: 'Payments at scale',
    figure: { value: 100, suffix: 'M+', label: 'customer ecosystem served' },
    text: 'Led modernization of services supporting Google Pay and Paytm, and delivered card payments for Amazon and Apple.',
  },
  {
    id: 'tata', company: 'Tata Neu', years: '2025 – now', title: 'Leading the next stage',
    headline: 'UPI, Cards, Payments and Insurance',
    text: 'Leading backend engineering, mentoring four engineers, with SBI and HDFC card payments integrated. Developed and led the ULIP insurance journey, because insurance always helps users.',
  },
]
