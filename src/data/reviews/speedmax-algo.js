// SpeedMax Algo review - original copy written from the product's published
// material (facts gathered 2026-12-16). No copied text.
export default {
  slug: 'speedmax-algo',
  keyword: 'SpeedMax Algo',
  name: 'SpeedMax Algo',
  tagline: 'Automated MT5 Gold Trading With Session Rules',
  headline: 'SpeedMax Algo Review: What Traders Should Know',
  seoTitle: 'SpeedMax Algo Review: What Traders Should Know',
  seoDescription:
    'SpeedMax Algo review: how this MT5 gold robot trades, its session-based rules, risk controls, licence costs and the missing live track record.',
  deck: 'An automated MT5 Expert Advisor for gold with session-based rules, stop losses and a trailing stop - but its live performance has never been independently verified.',
  date: 'Dec 16, 2026',
  readTime: '10 min read',
  byline: 'Chris Coverdale',
  accent: '#b45309',
  verdict: 'CAUTION',
  targetMarket: 'MT5 traders globally, gold (XAUUSD) focus',
  minimumDeposit: 'Not stated',
  depositMethods: 'Broker-dependent (spreads and execution vary)',
  support: 'Licence, setup guide and support contact delivered by email',
  scorecard: { easeOfUse: 4.4, features: 4.5, transparency: 4.1, security: 4.6, support: 4.2 },
  intro: [
    'SpeedMax Algo is an automated trading Expert Advisor (EA) for MetaTrader 5 that trades gold (XAUUSD). Its developer says the robot watches six selected moments across the Asia, London and New York sessions, checks recent price behaviour and the day\'s direction, and only places a trade when its conditions align.',
    'The system is designed to place a stop loss when a trade opens, calculate position size from a chosen account risk, and avoid martingale, grid trading and averaging down. Those are the developer\'s stated rules - not proof that the software will make a profit.',
    'The main point to consider is performance evidence. SpeedMax Algo publishes a historical MT5 backtest, but the developer says the results are not yet verified through Myfxbook. Treat the backtest as a simulation, not a forecast.',
  ],
  whatItClaims: [
    'Automated XAUUSD trading on MT5 across six selected moments in the Asia, London and New York sessions.',
    'A previous-hour price check and a daily-direction filter before any entry, with exact parameters kept private.',
    'Zero to six trades per day, around two on an average day, with no more than one trade per setup.',
    'A stop loss on every trade and automatic position sizing from the selected account risk.',
    'No martingale, grid trading or averaging down, and a trailing stop once a trade reaches one to two times the initial risk.',
    'One MT5 account per licence, with free lifetime updates advertised.',
  ],
  whatWeChecked: [
    'The trading logic: session timing, previous-hour analysis and daily direction are described, but the exact entry parameters and filters are proprietary.',
    'The risk controls: stop losses and automatic sizing are advertised; execution and lot sizing still need testing with your own broker.',
    'The backtest: a historical MT5 visual backtest is published for XAUUSD, but a backtest does not prove future or live-account performance.',
    'The live record: the developer says Myfxbook verification is not available yet, so no independently verified track record exists.',
    'Security and access: the EA runs inside the user\'s MT5 account without login credentials, but software permissions and the download source still need review.',
    'The pricing: monthly, six-month and lifetime options are advertised, and different pages have shown different offers - no fixed price is stated here.',
  ],
  steps: [
    {
      title: 'Purchase a licence',
      text: 'Buy through the official website and check the licence terms, renewal behaviour and extra-account charges before payment.',
    },
    {
      title: 'Install the EA',
      text: 'Take the robot file from the email after purchase, copy it into MQL5 > Experts in the MT5 data folder, then refresh the Expert Advisors list.',
    },
    {
      title: 'Attach and test',
      text: 'Open an XAUUSD chart on M30, attach SpeedMax Algo, allow algorithmic trading, enter your licence key, and observe it on a demo account first.',
    },
  ],
  pros: [
    'Session-based activity: designed to trade selected periods rather than run all day.',
    'Predefined risk controls: a stop loss on every trade and automatic position sizing.',
    'No martingale or grid: the stated strategy avoids increasing exposure to recover losses.',
    'Clear setup material: an installation video and written instructions are provided.',
    'Backtest access: a separate backtest page explains how to run a historical test in MT5.',
  ],
  cons: [
    'No independently verified live record: Myfxbook verification is not available yet.',
    'Proprietary entry rules: exact session windows, filters and parameters are undisclosed.',
    'Gold-only focus: built for XAUUSD, with no broad asset diversification.',
    'Broker conditions matter: spreads, commissions, execution speed and slippage can change results.',
    'Backtest limits: historical testing cannot reproduce every live market condition.',
  ],
  redFlags: [
    'The published backtest is not the same as a broker-verified live account record.',
    'Prices and promotions differ across pages on the official website, so the checkout total must be re-checked.',
    'Exact entry parameters remain proprietary, which limits independent review of the strategy.',
    'The advertised live verification is explicitly unavailable at review time.',
  ],
  faqs: [
    {
      q: 'Is SpeedMax Algo safe, legit or a scam?',
      a: 'We found no scam indicators in the product itself: the developer describes the rules, the risk controls and the installation clearly, and does not promise profits. The condition is the evidence gap - the published results are a historical backtest, and no Myfxbook-verified live record exists yet. We rate it CAUTION until independent live performance is published.',
    },
    {
      q: 'Does SpeedMax Algo use martingale or grid trading?',
      a: 'The developer says it does not use martingale, grid trading or averaging down. That is a description of the product\'s stated design, not an independent code audit.',
    },
    {
      q: 'Does SpeedMax Algo have verified live results?',
      a: 'No. The official website says Myfxbook verification is not available yet. The published results are historical backtests, which should not be treated as verified live performance.',
    },
    {
      q: 'How do I install SpeedMax Algo?',
      a: 'Download the EA file after purchase, place it in the MQL5 Experts folder, refresh the Expert Advisors list in the MT5 Navigator, open an XAUUSD chart on M30, attach the robot, enable algorithmic trading and enter your licence key. Test on a demo account before a live one.',
    },
    {
      q: 'How much does SpeedMax Algo cost?',
      a: 'The official website lists monthly, six-month and lifetime licence options, and one licence covers one MT5 account. Prices and promotions change, so check the live checkout total, renewal terms and extra-account charges before ordering.',
    },
  ],
  bottomLine: [
    'SpeedMax Algo has a clearly described product focus: automated gold trading on MT5 with selected market sessions, a previous-hour and daily-direction check, stop losses, automatic position sizing and trailing-stop management - and the developer states the system avoids martingale and grid recovery.',
    'The main limitation is the evidence behind its performance. The published backtest is historical, and a Myfxbook-verified live record is not available, so interested MT5 gold traders should research and test on a demo account before deciding whether to buy.',
  ],
}
