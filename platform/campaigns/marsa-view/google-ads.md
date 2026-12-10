# Marsa View Residences — Google Ads kit

Landing page: https://lamaison-re.com/marsa-view (Arabic: https://lamaison-re.com/ar/marsa-view)

## Before you switch the ads on

- [ ] The page is live on lamaison-re.com (it is built, not yet deployed).
- [ ] The ADREC advertising permit number is entered on the project in the CMS and shows at the foot of the page.
- [ ] IMKAN or the listing source confirms the prices, payment plan and completion date. The prices come from marsaviewreemisland.com, not from IMKAN's brochure.
- [ ] You have permission from IMKAN to advertise the project under its name and use its renders.
- [ ] The brochure's Drive link is in the CMS (`brochureLink`).
- [ ] The conversion action fires once per lead in GTM Preview (steps below).

## Campaign structure

Run Search first. Add Performance Max after two to three weeks, once the conversion action has real leads to learn from.

| Campaign | Ad groups | Share of budget | Bidding at launch |
|---|---|---|---|
| Search – Brand (EN + AR) | Brand | 10% | Maximise clicks, with a bid cap |
| Search – Al Reem (EN) | Area, Developer | 40% | Maximise conversions |
| Search – Investors (EN) | Off-plan / investor | 25% | Maximise conversions |
| Search – Arabic | Brand + area (AR) | 25% | Maximise conversions |
| Performance Max (later) | One asset group | take from the weakest Search campaign | Maximise conversions, then target CPA |

- **Locations:** start with the UAE and Saudi Arabia, Qatar, Kuwait, Oman and Bahrain. Test the UK and India as a separate campaign so they do not absorb the local budget.
- **Location option:** "Presence: people in or regularly in your targeted locations".
- **Languages:** set English campaigns to English, Arabic campaigns to Arabic.
- **Networks:** turn off Display Network and Search Partners on the Search campaigns at launch.
- **Final URLs:**
  - Brand: `https://lamaison-re.com/marsa-view?utm_source=google&utm_medium=cpc&utm_campaign=mv_brand`
  - Area: `https://lamaison-re.com/marsa-view?utm_source=google&utm_medium=cpc&utm_campaign=mv_reem`
  - Investors: `https://lamaison-re.com/marsa-view?utm_source=google&utm_medium=cpc&utm_campaign=mv_invest`
  - Arabic: `https://lamaison-re.com/ar/marsa-view?utm_source=google&utm_medium=cpc&utm_campaign=mv_ar`
- **Display path:** `lamaison-re.com/marsa-view/brochure`

## Keywords

**Brand (exact + phrase)**

```
[marsa view]
[marsa view reem island]
"marsa view residences"
"marsa view imkan"
"marsa view abu dhabi"
"marsa view price"
"marsa view floor plan"
"مارسا فيو"
```

**Area (exact + phrase)**

```
[apartments for sale al reem island]
"reem island off plan"
"new projects in reem island"
"al reem island waterfront apartments"
"makers district apartments"
"1 bedroom for sale reem island"
"2 bedroom for sale reem island"
"3 bedroom for sale reem island"
"شقق للبيع في جزيرة الريم"
"مشاريع جزيرة الريم الجديدة"
```

**Investor / off-plan (phrase)**

```
"off plan apartments abu dhabi"
"abu dhabi off plan payment plan"
"freehold apartments abu dhabi"
"buy property in abu dhabi"
"abu dhabi property investment"
"شقق على الخارطة أبوظبي"
"استثمار عقاري أبوظبي"
```

**Developer (phrase)**

```
"imkan properties"
"imkan abu dhabi"
"imkan reem island"
"pixel makers district"
"إمكان العقارية"
```

**Negative keywords (account list)**

```
rent
rental
for rent
lease
jobs
career
vacancy
salary
hotel
booking.com
airbnb
room
bedspace
studio
dubai
sharjah
marsa al arab
dubai marina
marsa alam
second hand
cheap
free
للايجار
إيجار
وظائف
دبي
مرسى علم
```

## Responsive search ads

Pin one brand or area headline to position 1 and leave everything else unpinned.

### Brand ad group

**Headlines** (max 30)

| # | Text | Chars |
|---|---|---|
| 1 | Marsa View by IMKAN | 19 |
| 2 | Marsa View Al Reem Island | 25 |
| 3 | Marsa View From AED 1.75M | 25 |
| 4 | 10% on Booking | 14 |
| 5 | Pay 60% on Completion | 21 |
| 6 | Official Floor Plans | 20 |
| 7 | Get the Brochure Today | 22 |
| 8 | 1 to 4 Bedroom Apartments | 25 |
| 9 | Waterfront on Reem Island | 25 |
| 10 | Handover February 2030 | 22 |
| 11 | Sea View Apartments | 19 |
| 12 | Check Availability | 18 |
| 13 | Talk to an Advisor | 18 |
| 14 | Payment Plan to 2030 | 20 |
| 15 | Corniche Al Reem Living | 23 |

**Descriptions** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | Waterfront 1–4 bedroom apartments by IMKAN. From AED 1.75M. Get the brochure and plans. | 87 |
| 2 | Reserve with 10%, pay 60% on completion in February 2030. Ask for the price list. | 81 |
| 3 | Infinity pool, gym, kids’ club and the promenade downstairs. Enquire today. | 75 |
| 4 | See floor plans for all four sizes and speak to a La Maison advisor on WhatsApp. | 80 |

### Al Reem ad group

**Headlines** (max 30)

| # | Text | Chars |
|---|---|---|
| 1 | Apartments on Al Reem Island | 28 |
| 2 | Off-Plan Reem Island | 20 |
| 3 | From AED 1.75M | 14 |
| 4 | Marsa View by IMKAN | 19 |
| 5 | Waterfront Living Abu Dhabi | 27 |
| 6 | 1BR From AED 1.75M | 18 |
| 7 | 2BR + Maid From AED 2.73M | 25 |
| 8 | 3BR + Maid From AED 4.49M | 25 |
| 9 | 10% on Booking | 14 |
| 10 | 60% Paid on Completion | 22 |
| 11 | Makers District Apartments | 26 |
| 12 | Sea Views Every Day | 19 |
| 13 | 20 Min to Downtown | 18 |
| 14 | Freehold Investment Zone | 24 |
| 15 | Get Floor Plans | 15 |

**Descriptions** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | New waterfront apartments in Makers District, Al Reem Island. From AED 1.75M. | 77 |
| 2 | Six 5% instalments to 2029, then 60% on completion. Get the brochure and price list. | 84 |
| 3 | Pixel architecture, sea views and a 1 km corniche at your door. By IMKAN. | 73 |
| 4 | 1 to 4 bedrooms, 21 layouts. Ask which homes are still available. | 65 |

### Investor ad group

**Headlines** (max 30)

| # | Text | Chars |
|---|---|---|
| 1 | Off-Plan Abu Dhabi 2030 | 23 |
| 2 | Buy Property in Abu Dhabi | 25 |
| 3 | Invest on Al Reem Island | 24 |
| 4 | From AED 1.75M | 14 |
| 5 | Just 10% to Reserve | 19 |
| 6 | 60% Due Only on Completion | 26 |
| 7 | Freehold Zone for Expats | 24 |
| 8 | IMKAN Developer | 15 |
| 9 | Marsa View Residences | 21 |
| 10 | Waterfront Apartments | 21 |
| 11 | Easy-to-Plan Instalments | 24 |
| 12 | Handover February 2030 | 22 |
| 13 | Compare 1–4 Bedrooms | 20 |
| 14 | Get the Price List | 18 |
| 15 | Advisor on WhatsApp | 19 |

**Descriptions** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | Reserve a waterfront apartment on Al Reem Island with 10%. 60% is due on completion. | 84 |
| 2 | Al Reem is an Abu Dhabi investment zone open to foreign buyers. Ask for details. | 80 |
| 3 | From AED 1.75M with instalments of 5% to July 2029. See the full payment plan. | 78 |
| 4 | La Maison advisors walk you through units, payments and paperwork. | 66 |

### Arabic ad groups

**Headlines** (max 30)

| # | Text | Chars |
|---|---|---|
| 1 | مارسا فيو من إمكان | 18 |
| 2 | شقق في جزيرة الريم | 18 |
| 3 | من 1.75 مليون درهم | 18 |
| 4 | 10% عند الحجز | 13 |
| 5 | 60% عند الإنجاز | 15 |
| 6 | شقق على الواجهة البحرية | 23 |
| 7 | غرفة إلى 4 غرف نوم | 18 |
| 8 | التسليم فبراير 2030 | 19 |
| 9 | احصل على الكتيّب | 16 |
| 10 | مخططات الشقق | 12 |
| 11 | إطلالات على البحر | 17 |
| 12 | تملّك على الخارطة | 17 |
| 13 | كورنيش الريم | 12 |
| 14 | خطة دفع ميسّرة | 14 |
| 15 | تحدّث مع مستشار | 15 |

**Descriptions** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | شقق على الواجهة البحرية من غرفة إلى 4 غرف من إمكان. من 1.75 مليون درهم. | 71 |
| 2 | احجز بـ10% وادفع 60% عند الإنجاز في فبراير 2030. اطلب قائمة الأسعار. | 68 |
| 3 | مسبح لامتناهٍ وصالة لياقة ونادي أطفال، والممشى البحري عند بابك. | 63 |
| 4 | اطلب الكتيّب والمخططات وتحدّث مع مستشار لا ميزون عبر واتساب. | 60 |

## Assets (extensions)

Sitelinks must lead to different pages, so these use real pages rather than `#` jumps within the landing page.

| Sitelink (25) | Line 1 (35) | Line 2 (35) | URL |
|---|---|---|---|
| Prices & Floor Plans | From AED 1.75M, 1 to 4 beds | 10% on booking, 60% at the end | https://lamaison-re.com/marsa-view |
| Project Details | Key facts about Marsa View | Sizes, amenities and location | https://lamaison-re.com/projects/marsa-view |
| About IMKAN | The developer behind it | Makers District and AlJurf | https://lamaison-re.com/developers/imkan |
| Al Reem Island Guide | Where the project sits | Compare homes on the island | https://lamaison-re.com/areas/al-reem-island |

**Callouts** (max 25)

| # | Text | Chars |
|---|---|---|
| 1 | 10% on Booking | 14 |
| 2 | 60% on Completion | 17 |
| 3 | Sea-View Apartments | 19 |
| 4 | Infinity Pool & Gym | 19 |
| 5 | Kids’ Club | 10 |
| 6 | Handover Feb 2030 | 17 |
| 7 | WhatsApp Advisors | 17 |
| 8 | Floor Plans on Request | 22 |

**Structured snippet**, header "Types": 1 Bedroom, 2 Bedroom, 3 Bedroom, 4 Bedroom

**Price assets** (type "Product tiers", qualifier "From", currency AED)

| Header | Price | Description |
|---|---|---|
| 1 Bedroom | 1,750,000 | From 768 sq ft |
| 2 Bedroom + Maid | 2,730,000 | From 1,434 sq ft |
| 3 Bedroom + Maid | 4,490,000 | From 2,022 sq ft |
| 4 Bedroom + Maid | 5,660,000 | 2,627 sq ft |

**Call asset:** +971 50 255 3641 (turn on call reporting). **Lead form asset:** optional; its leads will not reach the CMS without an integration, so leave it off at first.

## Performance Max asset group

**Headlines** (max 30)

| # | Text | Chars |
|---|---|---|
| 1 | Marsa View by IMKAN | 19 |
| 2 | From AED 1.75M | 14 |
| 3 | Pay 60% on Completion | 21 |
| 4 | Waterfront Apartments | 21 |
| 5 | 10% on Booking | 14 |

**Long headlines** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | Waterfront apartments on Al Reem Island by IMKAN, from AED 1.75M | 64 |
| 2 | Marsa View: wake to the sea and pay 60% only when it is completed | 65 |
| 3 | 1 to 4 bedroom homes in Makers District with the corniche at your door | 70 |
| 4 | Reserve with 10% and spread six instalments of 5% to July 2029 | 62 |
| 5 | The sea in view: new apartments on Corniche Al Reem, Abu Dhabi | 62 |

**Descriptions** (max 90)

| # | Text | Chars |
|---|---|---|
| 1 | From AED 1.75M. Get the brochure, floor plans and price list. | 61 |
| 2 | 10% on booking, 60% on completion in February 2030. | 51 |
| 3 | Infinity pool, gym, kids’ club and residents’ lounge. | 53 |
| 4 | Speak to a La Maison advisor on WhatsApp today. | 47 |

- **Business name:** La Maison
- **Images:** the folder `~/Downloads/Marsa View/Ads/` (landscape 1.91:1, square 1:1, portrait 4:5, logos).
- **Audience signals:** custom segment from the keyword lists above; website visitors (needs the Google Ads remarketing tag); interest segments "Residential properties (for sale)" and "Investing".
- **Final URL expansion:** off, so traffic stays on the campaign page.

## Policy notes

- No "guaranteed return", yield percentages or visa promises unless you hold written proof.
- Google restricts targeting housing ads by age, gender, parental status or postcode in some countries (the US and Canada). Do not target those countries without reading that policy.
- Keep the price in the ad identical to the price on the page.

## Conversion tracking (Google Tag Manager, container GTM-NTD4L3HW)

The page now pushes this once per stored lead:

```json
{ "event": "lead_submit", "lead_intent": "brochure", "lead_project": "marsa-view", "lead_locale": "en" }
```

1. **Google Ads → Goals → Conversions → New → Website → manual with code.** Name it `Marsa View – Lead`, category "Submit lead form", count "One". Copy its conversion **label**.
2. **GTM → Variables → New → Data Layer Variable:** name `lead_project`.
3. **GTM → Triggers → New → Custom Event:** event name `lead_submit`; fire on "Some custom events" where `lead_project` equals `marsa-view`.
4. **GTM → Tags → New → Google Ads Conversion Tracking:** conversion ID `18620005108`, the new label, the trigger from step 3.
5. Check that a **Conversion Linker** tag fires on All Pages.
6. **Preview**, submit one test lead, confirm the tag fired once, then **Submit** to publish. Delete the test lead in the CMS.

## First two weeks

- Check the search terms report every two days and add negatives.
- Judge ad groups on cost per lead, and on how many leads answer the phone, not on clicks.
- Pause keywords that spend twice your target cost per lead with no lead.
