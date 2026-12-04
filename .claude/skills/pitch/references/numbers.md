# Numbers — statistics, market, business plan

Every number here becomes an `E#` row in `docs/research/evidence.md` before it goes on a slide.

## 1. Hunt the three killer statistics

You need three numbers: one for **size** (how many people), one for **pain** (how much it costs them), one for **change** (why now).

Where to look, best first:
1. Official statistics: national statistics office (INS for Romania), Eurostat, ministries, OECD, World Bank.
2. Academic papers (Google Scholar): check sample size and year.
3. Reports from serious organizations: industry bodies, big consultancies, regulators.
4. Company data: annual reports, app store numbers, competitor public metrics.
5. **Our own data**: interviews, a quick survey (n ≥ 30, say so on the slide), usage of the prototype. Judges love numbers you collected yourself.

Rules:
- Open the source and find the number yourself. Search snippets are not sources.
- Write down exactly what it measures (who, where, when). Never stretch it to a bigger group or round it up.
- Prefer recent (≤ 3 years) and local (Cluj, Romania, EU) when the audience is local.
- Two independent sources agreeing beats one impressive source.

## 2. Make each number land

- **Human-sized**: "1 in 3 of you in this room", "every 11 seconds", "40 minutes every Friday", "the price of two coffees".
- **One number per slide or per sentence.** Huge type, short label, source in small print at the bottom.
- **Compare**: before vs after, us vs the workaround, Cluj vs EU average.
- **Pause before saying it.**
- Charts: one message per chart, highlight the one bar or line that matters and grey out the rest, write the conclusion as the chart title. Use the `dataviz` skill if available.

## 3. Market size: bottom-up only

Top-down math ("1% of a €50B market") makes judges and investors stop trusting the slide. Build it bottom-up:

```
number of real customers we can reach  (source)
× price per customer per year         (our pricing)
= SAM (serviceable market)
first-year realistic share = what our go-to-market plan can actually reach
```
Show the formula on the slide. Start local (Cluj → Romania → CEE), then show how it expands.

## 4. Business model and unit economics

| Item | Definition | Our number |
|---|---|---|
| Who pays | user, business, sponsor, city? | |
| Price | and why that price (anchored on the cost of the problem) | |
| CAC | cost to get one paying customer (by channel) | |
| Gross margin per customer | revenue minus direct costs (servers, payments, maps) | |
| LTV | margin per month × expected months as a customer | |
| LTV / CAC | aim ≥ 3 | |
| Payback | months to earn back the CAC | |

Label every assumption. Early stage: say which assumptions are the riskiest and how you'll test them in the next 90 days.

## 5. The business plan (`docs/pitch/business.md`)

- One-page canvas: segment, problem, value proposition, solution, unfair advantage, channels, revenue, costs, key metric.
- **First 100 users, exactly how**: names of channels, communities, partners, events. Specific beats big.
- **12-month plan**: milestones by quarter and what each one proves.
- **Use of funds** (grant or prize): line items, linked to milestones.
- **Risks and mitigations**: market, product, team, legal.
- **Model**: build the numbers in a Claude **Sheets** artifact with 3 scenarios (conservative, base, ambitious). The deck shows the base case and the formula.

## 6. Competition slide

A table or a 2×2 on the two dimensions **customers care about most**, not the two where we happen to win. Include the workaround ("WhatsApp + Google Maps"). Be fair to competitors: judges know them. Our edge has to be one clear sentence.
