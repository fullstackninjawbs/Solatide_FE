/**
 * Built-in wording of the 4 policy pages (Shipping, Privacy, Terms, Refunds), as the storefront
 * shipped it. The storefront shows this until a version is saved in Hub → Content → Policy pages,
 * and the Hub loads it into the editor ("Restore original wording"). Saved versions live in the
 * database (Server: models/PolicyPage.ts); edit the wording in the Hub, not here.
 *
 * Section html uses only simple tags (p, strong, ul/li, a, h3, blockquote = highlighted notice);
 * PolicyPageLayout styles them to match the original pages.
 */
export const POLICY_DEFAULTS = {
    "shipping": {
        "title": "Shipping Policy",
        "intro": "",
        "notice": "",
        "sections": [
            {
                "id": "dispatch-tracking",
                "title": "Dispatch & Tracking",
                "navTitle": "",
                "html": "<p>Orders are dispatched from <strong>Melbourne, VIC 3000, Australia</strong>. Orders are typically processed within 1-3 business days unless otherwise stated. Tracking information is provided after dispatch is confirmed.</p><p>If there is a delay or issue with dispatch or delivery, contact support via Telegram or email for assistance.</p>"
            },
            {
                "id": "shipping-overview",
                "title": "Shipping Overview",
                "navTitle": "",
                "html": "<p>We offer <strong>free express shipping worldwide</strong> on all orders over $300 AUD. Orders under $300 AUD incur standard shipping charges calculated at checkout.</p>"
            },
            {
                "id": "processing-dispatch",
                "title": "Processing & Dispatch",
                "navTitle": "",
                "html": "<p>Orders are typically processed and dispatched within <strong>1-3 business days</strong> of payment confirmation. During peak periods or due to stock availability, processing may extend to 5-10 business days. You will receive tracking information via email once your order is dispatched.</p>"
            },
            {
                "id": "delivery-timeframes",
                "title": "Delivery Timeframes",
                "navTitle": "",
                "html": "<ul><li><strong>Australia:</strong> 3-7 business days after dispatch</li><li><strong>International:</strong> 7-21 business days after dispatch (varies by location and customs processing)</li></ul><p>Delivery times are estimates and may be affected by customs clearance, public holidays, carrier delays, weather events, or other circumstances beyond our control.</p>"
            },
            {
                "id": "payment-deadline",
                "title": "Payment Deadline",
                "navTitle": "",
                "html": "<p>Orders placed using manual payment methods (PayID or bank transfer) must be paid within <strong>15 minutes</strong> of order placement. Unpaid orders are automatically cancelled and items returned to stock. This ensures fair inventory allocation for all customers.</p>"
            },
            {
                "id": "packaging-standards",
                "title": "Packaging Standards",
                "navTitle": "",
                "html": "<p>All products are carefully packaged to ensure safe transit:</p><ul><li>Secure, professional dispatch packaging</li><li>Impact protection for glass vials during transport</li><li>Tamper seals to prevent tampering or contamination</li></ul>"
            },
            {
                "id": "order-tracking",
                "title": "Order Tracking",
                "navTitle": "",
                "html": "<p>Once dispatched, you will receive an email with tracking information. Use this to monitor your shipment's progress. For order status questions, <a href=\"/pages/contact-us\">contact our team</a>.</p>"
            },
            {
                "id": "customs-compliance",
                "title": "Order Customs & Import Compliance",
                "navTitle": "Customs & Import Compliance",
                "html": "<blockquote><p><strong>Important:</strong> It is the buyer's responsibility to ensure compliance with all local, state, federal, and international laws regarding import and possession of research compounds.</p></blockquote><p>Solatide Biosciences is not responsible for:</p><ul><li>Customs delays or clearance issues</li><li>Seizure or destruction of products by customs authorities</li><li>Import duties, taxes, or fees imposed by your country</li><li>Legal consequences arising from non-compliance with local regulations</li></ul><p>Review our <a href=\"/pages/research-use-disclaimer\">Research Use Disclaimer</a> for more information about buyer responsibilities.</p>"
            },
            {
                "id": "damaged-lost",
                "title": "Damaged or Lost Parcels",
                "navTitle": "",
                "html": "<p>If your order arrives damaged or does not arrive within the expected timeframe, refer to our <a href=\"/pages/refund-policy\">Refunds &amp; Returns Policy</a>.</p><p>For damaged items, contact us within 40 hours of delivery with your order number and clear photographic evidence of the damaged product and shipping box.</p>"
            },
            {
                "id": "undeliverable",
                "title": "Undeliverable Orders",
                "navTitle": "",
                "html": "<p>If a parcel is returned as undeliverable due to incorrect address information, refusal of delivery, or customs issues, we will contact you to arrange reshipment. Additional shipping fees apply for reshipment.</p>"
            },
            {
                "id": "support-links",
                "title": "Related Support Links",
                "navTitle": "",
                "html": "<ul><li><a href=\"/pages/contact-us\">Contact Us</a></li><li><a href=\"/pages/faq\">FAQ</a></li><li><a href=\"/pages/coa-lab-testing\">COA &amp; Lab Testing</a></li></ul>"
            }
        ]
    },
    "privacy": {
        "title": "Privacy Policy",
        "intro": "Solatide Biosciences operates this store and website, including all related information, content, features, tools, products and services, in order to provide you, the customer, with a curated shopping experience (the \"Services\"). This Privacy Policy describes how we collect, use, and disclose your personal information when you visit, use, or make a purchase or other transaction using the Services or otherwise communicate with us. If there is a conflict between our Terms of Service and this Privacy Policy, this Privacy Policy controls with respect to the collection, processing, and disclosure of your personal information.",
        "notice": "<p><strong>Disclaimer:</strong> Please read this Privacy Policy carefully. By using and accessing any of the Services, you acknowledge that you have read this Privacy Policy and understand the collection, use, and disclosure of your information as described in this Privacy Policy.</p>",
        "sections": [
            {
                "id": "personal-information",
                "title": "Personal Information We Collect or Process",
                "navTitle": "",
                "html": "<p>When we use the term \"personal information,\" we are referring to information that identifies or can reasonably be linked to you or another person. Personal information does not include information that is collected anonymously or that has been de-identified, so that it cannot identify or be reasonably linked to you. We may collect or process the following categories of personal information, including inferences drawn from this personal information, depending on how you interact with the Services, where you live, and as permitted or required by applicable law:</p><ul><li><strong>Contact details</strong> including your name, address, billing address, shipping address, phone number, and email address.</li><li><strong>Financial information</strong> including credit card, debit card, and financial account numbers, payment card information, financial account information, transaction details, form of payment, payment confirmation and other payment details.</li><li><strong>Account information</strong> including your username, password, security questions, preferences and settings.</li><li><strong>Transaction information</strong> including the items you view, put in your cart, add to your wishlist, or purchase, return, exchange or cancel and your past transactions.</li><li><strong>Communications with us</strong> including the information you include in communications with us, for example, when sending a customer support inquiry.</li><li><strong>Device information</strong> including information about your device, browser, or network connection, your IP address, and other unique identifiers.</li><li><strong>Usage information</strong> including information regarding your interaction with the Services, including how and when you interact with or navigate the Services.</li></ul>"
            },
            {
                "id": "information-sources",
                "title": "Personal Information Sources",
                "navTitle": "",
                "html": "<p>We may collect personal information from the following sources:</p><ul><li><strong>Directly from you</strong> including when you create an account, visit or use the Services, communicate with us, or otherwise provide us with your personal information;</li><li><strong>Automatically through the Services</strong> including from your device when you use our products or services or visit our websites, and through the use of cookies and similar technologies;</li><li><strong>From our service providers</strong> including when we engage them to enable certain technology and when they collect or process your personal information on our behalf;</li><li><strong>From our partners or other third parties.</strong></li></ul>"
            },
            {
                "id": "use-information",
                "title": "How We Use Your Personal Information",
                "navTitle": "",
                "html": "<p>Depending on how you interact with us or which of the Services you use, we may use personal information for the following purposes:</p><ul><li><strong>Provide, Tailor, and Improve the Services.</strong> We use your personal information to provide you with the Services, including to perform our contract with you, to process your payments, to fulfill your orders, to remember your preferences and items you are interested in, to send notifications to you related to your account, to process purchases, returns, exchanges or other transactions, to create, maintain and otherwise manage your account, to arrange for shipping, to facilitate any returns and exchanges, to enable you to post reviews, and to create a customized shopping experience for you, such as recommending products related to your purchases. This may include using your personal information to better tailor and improve the Services.</li><li><strong>Marketing and Advertising.</strong> We use your personal information for marketing and promotional purposes, such as to send marketing, advertising and promotional communications by email, text message or postal mail, and to show you online advertisements for products or services on the Services or other websites, including based on items you previously have purchased or added to your cart and other activity on the Services.</li><li><strong>Security and Fraud Prevention.</strong> We use your personal information to authenticate your account, to provide a secure payment and shopping experience, detect, investigate or take action regarding possible fraudulent, illegal, unsafe, or malicious activity, protect public safety, and to secure our services. If you choose to use the Services and register an account, you are responsible for keeping your account credentials safe. We highly recommend that you do not share your username, password or other access details with anyone else.</li><li><strong>Communicating with You.</strong> We use your personal information to provide you with customer support, to be responsive to you, to provide effective services to you and to maintain our business relationship with you.</li><li><strong>Legal Reasons.</strong> We use your personal information to comply with applicable law or respond to valid legal process, including requests from law enforcement or government agencies, to investigate or participate in civil discovery, potential or actual litigation, or other adversarial legal proceedings, and to enforce or investigate potential violations of our terms or policies.</li></ul>"
            },
            {
                "id": "disclose-information",
                "title": "How We Disclose Personal Information",
                "navTitle": "",
                "html": "<p>In certain circumstances, we may disclose your personal information to third parties for legitimate purposes subject to this Privacy Policy. Such circumstances may include:</p><ul><li><strong>With vendors and other third parties</strong> who perform services on our behalf (e.g. IT management, payment processing, data analytics, customer support, cloud storage, fulfillment and shipping).</li><li><strong>With business and marketing partners</strong> to provide marketing services and advertise to you. For example, we support personalized advertising with third-party services based on your online activity with different merchants and websites. Our business and marketing partners will use your information in accordance with their own privacy notices. Depending on where you reside, you may have a right to direct us not to share information about you to show you targeted advertisements and marketing based on your online activity with different merchants and websites. You can exercise your rights to opt-out of those uses here.</li><li><strong>When you direct, request us or otherwise consent</strong> to our disclosure of certain information to third parties, such as to ship you products or through your use of social media widgets or login integrations.</li><li><strong>With our affiliates</strong> or otherwise within our corporate group.</li><li><strong>In connection with a business transaction</strong> such as a merger or bankruptcy, to comply with any applicable legal obligations (including to respond to subpoenas, search warrants and similar requests), to enforce any applicable terms of service or policies, and to protect or defend the Services, our rights, and the rights of our users or others.</li></ul>"
            },
            {
                "id": "third-party-links",
                "title": "Third Party Websites and Links",
                "navTitle": "",
                "html": "<p>The Services may provide links to websites or other online platforms operated by third parties. If you follow links to sites not affiliated or controlled by us, you should review their privacy and security policies and other terms and conditions. We do not guarantee and are not responsible for the privacy or security of such sites, including the accuracy, completeness, or reliability of information found on these sites. Information you provide on public or semi-public venues, including information you share on third-party social networking platforms may also be viewable by other users of the Services and/or users of those third-party platforms without limitation as to its use by us or by a third party. Our inclusion of such links does not, by itself, imply any endorsement of the content on such platforms or of their owners or operators, except as disclosed on the Services.</p>"
            },
            {
                "id": "childrens-data",
                "title": "Children's Data",
                "navTitle": "",
                "html": "<p>The Services are not intended to be used by children, and we do not knowingly collect any personal information about children under the age of majority in your jurisdiction. If you are the parent or guardian of a child who has provided us with their personal information, you may contact us using the contact details set out below to request that it be deleted.As of the Effective Date of this Privacy Policy, we do not have actual knowledge that we \"share\" or \"sell\" (as those terms are defined in applicable law) personal information of individuals under 16 years of age.</p>"
            },
            {
                "id": "security-retention",
                "title": "Security and Retention of Your Information",
                "navTitle": "",
                "html": "<p>Please be aware that no security measures are perfect or impenetrable, and we cannot guarantee \"perfect security.\" In addition, any information you send to us may not be secure while in transit. We recommend that you do not use unsecure channels to communicate sensitive or confidential information to us.</p><p>How long we retain your personal information depends on different factors, such as whether we need the information to maintain your account, to provide you with Services, comply with legal obligations, resolve disputes or enforce other applicable contracts and policies.</p>"
            },
            {
                "id": "rights-choices",
                "title": "Your Rights and Choices",
                "navTitle": "",
                "html": "<p>Depending on where you live, you may have some or all of the rights listed below in relation to your personal information. However, these rights are not absolute, may apply only in certain circumstances and, in certain cases, we may decline your request as permitted by law.</p><ul><li><strong>Right to Access / Know.</strong> You may have a right to request access to personal information that we hold about you.</li><li><strong>Right to Delete.</strong> You may have a right to request that we delete personal information we maintain about you.</li><li><strong>Right to Correct.</strong> You may have a right to request that we correct inaccurate personal information we maintain about you.</li><li><strong>Right of Portability.</strong> You may have a right to receive a copy of the personal information we hold about you and to request that we transfer it to a third party, in certain circumstances and with certain exceptions.</li><li><strong>Right to Opt out of Sale or Sharing for Targeted Advertising.</strong> Depending on where you reside, you may have a right to opt out of the \"sale\" or \"share\" of your personal information or to opt out of the processing of your personal information for purposes considered to be \"targeted advertising\", as defined in applicable privacy laws. You can exercise your rights to opt-out of those uses here. Please note that if you visit our website with the Global Privacy Control opt-out preference signal enabled, depending on where you are, we will automatically treat this as a request to opt-out for the device and browser that you use to visit the website. If we are able to associate the device sending the signal to your account, we will apply the opt out request to the account as well. To learn more about Global Privacy Control, you can visit https://globalprivacycontrol.org/. Other than the Global Privacy Control, we do not recognize other \"Do Not Track\" signals that may be sent from your web browser or device.</li><li><strong>Managing Communication Preferences.</strong> We may send you promotional emails, and you may opt out of receiving these at any time by using the unsubscribe option displayed in our emails to you. If you opt out, we may still send you non-promotional emails, such as those about your account or orders that you have made.</li></ul><hr><p><strong>If you reside in the UK or European Economic Area, and subject to exceptions and limitations provided by local law, you may exercise the following rights in addition to the rights outlined above:</strong></p><ul><li><strong>Objection to Processing and Restriction of Processing:</strong> You may have the right to ask us to stop or restrict our processing of personal information for certain purposes.</li><li><strong>Withdrawal of Consent:</strong> Where we rely on consent to process your personal information, you have the right to withdraw this consent. If you withdraw your consent, this will not affect the lawfulness of any processing based on your consent before its withdrawal.</li></ul><p>You may exercise any of these rights where indicated on the Services or by contacting us using the contact details provided below.</p><p>We will not discriminate against you for exercising any of these rights. We may need to verify your identity before we can process your requests, as permitted or required under applicable law. In accordance with applicable laws, you may designate an authorized agent to make requests on your behalf to exercise your rights. Before accepting such a request from an agent, we will require that the agent provide proof you have authorized them to act on your behalf, and we may need you to verify your identity directly with us. We will respond to your request in a timely manner as required under applicable law.</p>"
            },
            {
                "id": "complaints",
                "title": "Complaints",
                "navTitle": "",
                "html": "<p>If you have complaints about how we process your personal information, please contact us using the contact details provided below. Depending on where you live, you may have the right to appeal our decision by contacting us using the contact details set out below, or lodge your complaint with your local data protection authority. For the EEA, you can find a list of the responsible data protection supervisory authorities here.</p>"
            },
            {
                "id": "international-transfers",
                "title": "International Transfers",
                "navTitle": "",
                "html": "<p>Please note that we may transfer, store and process your personal information outside the country you live in.</p><p>If we transfer your personal information out of the European Economic Area or the United Kingdom, we will rely on recognized transfer mechanisms like the European Commission's Standard Contractual Clauses, or any equivalent contracts issued by the relevant competent authority of the UK, as relevant, unless the data transfer is to a country that has been determined to provide an adequate level of protection.</p>"
            },
            {
                "id": "policy-changes",
                "title": "Changes to This Privacy Policy",
                "navTitle": "",
                "html": "<p>We may update this Privacy Policy from time to time, including to reflect changes to our practices or for other operational, legal, or regulatory reasons. We will post the revised Privacy Policy on this website, update the \"Last updated\" date and provide notice as required by applicable law.</p>"
            }
        ]
    },
    "terms": {
        "title": "Terms of Service",
        "intro": "These Terms of Service (\"Terms\") govern your access to and use of the Solatide Biosciences website, online store, products, content, tools, calculators, research resources, and related services (collectively, the \"Services\").",
        "notice": "<p><strong>Disclaimer:</strong> By accessing or using the Services, or by placing an order with Solatide Biosciences (\"we\", \"us\", \"our\"), you agree to be bound by these Terms together with our <a href=\"/pages/privacy-policy\">Privacy Policy</a>, <a href=\"/pages/shipping-policy\">Shipping Policy</a>, <a href=\"/pages/refund-policy\">Refund Policy</a>, <a href=\"/pages/research-use-disclaimer\">Research Use Disclaimer</a>, and any other policies or notices posted on our website from time to time.</p><p>If you do not agree to these Terms, you must not access or use the Services.</p>",
        "sections": [
            {
                "id": "eligibility",
                "title": "Eligibility and authority",
                "navTitle": "",
                "html": "<p>You must be at least 18 years old, or the age of legal majority in your jurisdiction, to access the Services or place an order.</p><p>By using the Services, you represent and warrant that:</p><ul><li>you are legally capable of entering into a binding contract;</li><li>all information you provide is true, current, complete, and accurate;</li><li>you are accessing and purchasing our products solely for lawful purposes and in accordance with these Terms; and</li><li>you will not use our Services or products in any way that is unlawful, prohibited, misleading, or inconsistent with our Research Use Disclaimer.</li></ul>"
            },
            {
                "id": "research",
                "title": "Research-use-only products",
                "navTitle": "",
                "html": "<p>All compounds, lyophilised peptides, reagents, and related products sold by Solatide Biosciences are supplied strictly for in-vitro laboratory, analytical, and scientific research purposes only.</p><p>Our products are not intended or offered for:</p><ul><li>human use or human consumption;</li><li>veterinary use or administration;</li><li>clinical use;</li><li>diagnostic use;</li><li>therapeutic use;</li><li>preventative use;</li><li>cosmetic use;</li><li>household use;</li><li>administration to any living organism; or</li><li>any unlawful purpose.</li></ul><p>You acknowledge and agree that:</p><ul><li>you are purchasing and using products solely for legitimate research purposes;</li><li>you will not misuse, repackage, relabel, market, transfer, or supply products for any prohibited purpose; and</li><li>any educational, analytical, technical, structural, or molecular information made available on the website is provided for research-identification and general informational purposes only and does not constitute medical, clinical, therapeutic, diagnostic, veterinary, or safety advice.</li></ul>"
            },
            {
                "id": "buyer",
                "title": "Buyer responsibilities",
                "navTitle": "",
                "html": "<p>As a buyer, you assume all responsibility and liability for the handling, storage, and use of our products. You agree to ensure that:</p><ul><li>all research involving our products is conducted under strict laboratory conditions by qualified professionals;</li><li>you follow all applicable local, state, and federal laws and regulations regarding the purchase, possession, and use of our products;</li><li>you maintain appropriate safety protocols and wear adequate personal protective equipment (PPE) when handling any compounds; and</li><li>you will safely dispose of any unused or waste products in accordance with environmental and safety guidelines.</li></ul>"
            },
            {
                "id": "account",
                "title": "Account, order, and information accuracy",
                "navTitle": "",
                "html": "<p>You may browse the website without creating an account, but certain features may require you to provide information such as your name, email, billing details, shipping details, and payment information.</p><p>You agree that:</p><ul><li>all information submitted by you is accurate and complete;</li><li>you will promptly update any information that becomes inaccurate;</li><li>you will not impersonate any person or entity or otherwise submit misleading information; and</li><li>you are responsible for maintaining the confidentiality of any login credentials associated with your account.</li></ul><p>We reserve the right to refuse service, suspend accounts, or cancel orders where information appears inaccurate, incomplete, suspicious, fraudulent, or inconsistent with these Terms.</p>"
            },
            {
                "id": "product",
                "title": "Product information and website content",
                "navTitle": "",
                "html": "<p>We aim to ensure that product descriptions, images, technical details, educational pages, and other content on the website are as accurate as reasonably possible. However:</p><ul><li>all product information is subject to change without notice;</li><li>images and visual representations are illustrative and may vary from actual appearance;</li><li>educational and research content is general information only;</li><li>we do not warrant that website content is complete, current, error-free, or suitable for your intended use; and</li><li>it is your responsibility to independently verify the suitability of any product for your lawful research purpose.</li></ul><p>Nothing on the website constitutes medical advice, therapeutic advice, clinical advice, veterinary advice, legal advice, or regulatory advice.</p>"
            },
            {
                "id": "orders",
                "title": "Orders and acceptance",
                "navTitle": "",
                "html": "<p>When you place an order, you are making an offer to purchase products subject to these Terms.</p><p>No order is binding on us until we accept it. We may accept, reject, limit, or cancel any order at our discretion, including where:</p><ul><li>stock is unavailable;</li><li>there is a pricing or listing error;</li><li>payment is not received or cannot be verified;</li><li>the order appears suspicious, fraudulent, or high-risk;</li><li>the order appears inconsistent with research-only positioning;</li><li>we suspect the products may be intended for human use, veterinary use, clinical use, resale, export, or any prohibited purpose; or</li><li>we are unable to complete the order for legal, regulatory, compliance, or operational reasons.</li></ul><p>We may contact you for additional information before accepting or dispatching an order.</p>"
            },
            {
                "id": "manual",
                "title": "Manual payment orders",
                "navTitle": "",
                "html": "<p>Where manual payment methods such as PayID or bank transfer are offered, payment must be received within the timeframe stated on the website or checkout.</p><p>If payment is not received within that timeframe:</p><ul><li>the order may be automatically cancelled;</li><li>stock may be returned to inventory; and</li><li>no contract for sale will arise unless and until payment is received and the order is accepted by us.</li></ul>"
            },
            {
                "id": "pricing",
                "title": "Pricing, taxes, and billing",
                "navTitle": "",
                "html": "<p>Unless stated otherwise, prices displayed on the website are in Australian dollars.</p><p>You agree that:</p><ul><li>prices, promotions, and product availability may change without notice;</li><li>shipping charges, taxes, duties, levies, customs fees, and other charges may apply in addition to the listed product price;</li><li>you are responsible for all applicable import duties, taxes, fees, and charges imposed by any customs or regulatory authority; and</li><li>if a pricing, listing, or calculation error occurs, we may cancel or refuse the affected order and refund any amount paid.</li></ul><p>You must provide valid and accurate payment information. You authorise us and our payment providers to verify and process payments for orders placed through the website.</p>"
            },
            {
                "id": "shipping",
                "title": "Shipping, delivery, and risk",
                "navTitle": "",
                "html": "<p>Shipping and delivery are subject to our <a href=\"/pages/shipping-policy\">Shipping Policy</a>.</p><p>By placing an order, you acknowledge and agree that:</p><ul><li>shipping and delivery timeframes are estimates only and are not guaranteed;</li><li>delays may occur due to customs, courier delays, stock constraints, holidays, payment verification, compliance reviews, or other matters outside our control;</li><li>title to the goods passes to you when the goods are dispatched or otherwise as required by applicable law;</li><li>risk of loss, delay, seizure, destruction, or damage during shipment passes in accordance with applicable law and the terms of our Shipping Policy; and</li><li>you are responsible for ensuring that shipping details provided by you are correct and complete.</li></ul><p>If an order is returned to us as undeliverable due to incorrect address details, refusal, customs issues, or other matters attributable to you, we may require payment of additional shipping or handling fees before any reshipment.</p>"
            },
            {
                "id": "customs",
                "title": "Customs, imports, and cross-border orders",
                "navTitle": "",
                "html": "<p>You are solely responsible for ensuring that any order placed with us complies with all laws, regulations, permit requirements, import controls, customs rules, and other legal requirements that apply in your jurisdiction.</p><p>We are not responsible for:</p><ul><li>customs delays;</li><li>customs inspections;</li><li>seizures, holds, or destruction by customs or border authorities;</li><li>refusal of entry;</li><li>permits, approvals, or licences required by your jurisdiction;</li><li>duties, taxes, or fees imposed by authorities; or</li><li>any losses arising from non-compliance with local laws by you.</li></ul><p>Except where required by law, orders affected by customs or regulatory action are not eligible for refund, replacement, or compensation.</p>"
            },
            {
                "id": "refunds",
                "title": "Refunds, returns, and remedies",
                "navTitle": "",
                "html": "<p>Refunds, returns, and replacements are governed by our <a href=\"/pages/refund-policy\">Refund Policy</a> and by any rights you may have under the Australian Consumer Law or other non-excludable laws.</p><p>Subject to those laws:</p><ul><li>we do not accept change-of-mind returns;</li><li>we do not accept returns of sensitive research compounds after dispatch because we cannot verify storage conditions, environmental exposure, handling, chain of custody, or integrity after the products leave our control;</li><li>if a product arrives damaged in transit or you receive the wrong item, you must notify us within the timeframe stated in our Refund Policy and provide the evidence requested by us;</li><li>where a refund or replacement is approved, we may require reasonable supporting information before processing it; and</li><li>any approved refund will be made to the original payment method unless otherwise required by law.</li></ul><h3>Australian Consumer Law notice</h3><p>Nothing in these Terms excludes, restricts, or modifies any consumer guarantee, statutory right, or other right or remedy you may have under the Australian Consumer Law or any other applicable law that cannot lawfully be excluded, restricted, or modified.</p><p>If you are entitled to rights or remedies under the Australian Consumer Law, those rights apply despite anything else in these Terms.</p><p>For goods and services supplied to consumers in Australia, the following applies:</p><p>Our goods and services come with guarantees that cannot be excluded under the Australian Consumer Law. For major failures with the service, you are entitled:</p><ul><li>to cancel your service contract with us; and</li><li>to a refund for the unused portion, or to compensation for its reduced value.</li></ul><p>You are also entitled to choose a refund or replacement for major failures with goods.</p><p>If a failure with the goods or a service does not amount to a major failure, you are entitled to have the failure rectified in a reasonable time. If this is not done, you are entitled to a refund for the goods and to cancel the contract for the service and obtain a refund of any unused portion.</p>"
            },
            {
                "id": "refuse",
                "title": "Right to refuse or cancel orders",
                "navTitle": "",
                "html": "<p>We reserve the right to refuse, suspend, hold, or cancel any order at any time before or after payment where reasonably necessary to protect our business, comply with law, or enforce our research-only position.</p><p>This includes where we believe, acting reasonably, that:</p><ul><li>the order may involve unlawful use;</li><li>the products may be intended for human or veterinary administration;</li><li>the products may be intended for clinical, therapeutic, cosmetic, or prohibited purposes; or</li><li>the order may expose us to regulatory, legal, or reputational risk.</li></ul><p>Where we cancel an order after payment has been received, we will refund the amount paid, less any amount we are legally entitled to retain or any deduction permitted by law.</p>"
            },
            {
                "id": "prohibited",
                "title": "Prohibited conduct",
                "navTitle": "",
                "html": "<p>You must not use the website or Services:</p><ul><li>for any unlawful, fraudulent, deceptive, or malicious purpose;</li><li>to infringe intellectual property or other rights;</li><li>to harvest data, scrape content, crawl the website, or automate access without our written permission;</li><li>to upload malicious code, attempt to interfere with the website, or bypass security features;</li><li>to submit false, misleading, defamatory, abusive, or unlawful content;</li><li>to purchase products for prohibited uses; or</li><li>to resell, export, distribute, or repackage products without our prior written approval where such conduct would create compliance, safety, or legal risk.</li></ul><p>We may suspend or block access to the Services where we reasonably suspect prohibited conduct.</p>"
            },
            {
                "id": "ip",
                "title": "Intellectual property",
                "navTitle": "",
                "html": "<p>All website content, including text, branding, product names, graphics, layout, logos, images, design elements, page structure, research content, downloadable material, and software-related content, is owned by us or licensed to us and is protected by applicable intellectual property laws.</p><p>You may access and use the website for your own lawful personal or internal research-related information purposes only. You must not, without our prior written consent, reproduce, republish, distribute, modify, reverse engineer, create derivative works from, commercially exploit, or otherwise use any website content except as permitted by law.</p><p>All rights not expressly granted are reserved.</p>"
            },
            {
                "id": "reviews",
                "title": "Reviews, submissions, and feedback",
                "navTitle": "",
                "html": "<p>If you submit feedback, reviews, suggestions, ideas, testimonials, comments, or other material to us, you grant us a non-exclusive, worldwide, perpetual, irrevocable, royalty-free licence to use, reproduce, adapt, publish, display, edit, and distribute that material for our business purposes, subject to applicable law.</p><p>You warrant that:</p><ul><li>you have the right to submit the material;</li><li>the material is accurate to the best of your knowledge; and</li><li>the material does not infringe third-party rights or contain unlawful content.</li></ul><p>We may remove or decline to publish submissions at our discretion.</p>"
            },
            {
                "id": "third-party",
                "title": "Third-party tools, services, and links",
                "navTitle": "",
                "html": "<p>The website may contain links to third-party websites, apps, tools, analytics, payment services, communication channels, or embedded content. We do not control those third parties and are not responsible for their content, availability, acts, omissions, or policies.</p><p>Your use of any third-party service is at your own risk and may be subject to separate terms and privacy policies.</p>"
            },
            {
                "id": "privacy",
                "title": "Privacy",
                "navTitle": "",
                "html": "<p>Your use of the Services is also governed by our <a href=\"/pages/privacy-policy\">Privacy Policy</a>.</p><p>You acknowledge that:</p><ul><li>personal information submitted through the website may be processed by Shopify and other service providers to facilitate the Services; and</li><li>we may collect, use, store, and disclose information in accordance with our Privacy Policy and applicable law.</li></ul>"
            },
            {
                "id": "disclaimer",
                "title": "Disclaimer",
                "navTitle": "",
                "html": "<p>To the maximum extent permitted by law, and subject to any non-excludable rights:</p><ul><li>the Services and website content are provided on an \"as is\" and \"as available\" basis;</li><li>we do not warrant that the Services will be uninterrupted, secure, error-free, or free of viruses or harmful components;</li><li>we do not warrant that the website, products, or content will meet your requirements or expectations;</li><li>we do not warrant that product descriptions, educational pages, research pages, calculators, or technical information are complete, current, or suitable for any particular purpose; and</li><li>all use of the products is at your own risk, subject to your non-excludable rights under applicable law.</li></ul>"
            },
            {
                "id": "liability",
                "title": "Limitation of liability",
                "navTitle": "",
                "html": "<p>To the maximum extent permitted by law, and subject to any rights that cannot be excluded under the Australian Consumer Law or other applicable law, we are not liable for any indirect, incidental, special, punitive, or consequential loss, including:</p><ul><li>loss of profit,</li><li>loss of revenue,</li><li>loss of opportunity,</li><li>loss of data,</li><li>loss of business,</li><li>reputational damage,</li><li>customs seizure,</li><li>regulatory action against you, or</li><li>losses arising from misuse of products.</li></ul><p>To the maximum extent permitted by law, our total aggregate liability arising out of or in connection with any claim relating to the Services or products is limited to the greater of:</p><ul><li>the amount actually paid by you for the relevant order giving rise to the claim; or</li><li>any minimum amount required by applicable law.</li></ul><p>Nothing in these Terms limits or excludes liability for any matter that cannot lawfully be limited or excluded.</p>"
            },
            {
                "id": "indemnity",
                "title": "Indemnity",
                "navTitle": "",
                "html": "<p>You indemnify and hold us harmless from and against any loss, damage, cost, claim, liability, or expense (including reasonable legal costs) arising out of or in connection with:</p><ul><li>your breach of these Terms;</li><li>your misuse of the Services or products;</li><li>your breach of any law;</li><li>your infringement of third-party rights;</li><li>your importation, possession, handling, storage, transport, use, resale, export, or disposal of products; or</li><li>any prohibited or unlawful use of products by you or anyone to whom you supply or make products available.</li></ul>"
            },
            {
                "id": "force-majeure",
                "title": "Force majeure",
                "navTitle": "",
                "html": "<p>We are not liable for any failure or delay in performing our obligations where that failure or delay results from events beyond our reasonable control, including natural disasters, public health events, war, cyber incidents, supplier disruption, courier delay, customs action, government action, labour shortage, utility failure, or stock shortages.</p>"
            },
            {
                "id": "suspension",
                "title": "Suspension and termination",
                "navTitle": "",
                "html": "<p>We may suspend, restrict, or terminate your access to the Services at any time if:</p><ul><li>you breach these Terms;</li><li>we reasonably suspect unlawful, unsafe, or prohibited conduct; or</li><li>your conduct exposes us to legal, compliance, regulatory, safety, payment, or reputational risk.</li></ul><p>Termination does not affect any accrued rights, obligations, or remedies.</p>"
            },
            {
                "id": "changes",
                "title": "Changes to products, services, and terms",
                "navTitle": "",
                "html": "<p>We may:</p><ul><li>change, withdraw, suspend, or discontinue products or Services at any time;</li><li>update product information, pricing, policies, and website content; and</li><li>amend these Terms from time to time.</li></ul><p>Updated Terms take effect when published on the website unless stated otherwise. Your continued use of the Services after publication constitutes acceptance of the updated Terms.</p>"
            },
            {
                "id": "severability",
                "title": "Severability",
                "navTitle": "",
                "html": "<p>If any provision of these Terms is held to be invalid, illegal, void, or unenforceable, that provision will be read down or severed to the extent necessary, and the remaining provisions will continue in full force and effect.</p>"
            },
            {
                "id": "waiver",
                "title": "Waiver",
                "navTitle": "",
                "html": "<p>A failure or delay by us to exercise any right under these Terms does not operate as a waiver of that right.</p>"
            },
            {
                "id": "assignment",
                "title": "Assignment",
                "navTitle": "",
                "html": "<p>You may not assign, transfer, sublicense, or otherwise deal with your rights or obligations under these Terms without our prior written consent.</p><p>We may assign, transfer, novate, or otherwise deal with our rights and obligations under these Terms without notice to you where permitted by law.</p>"
            },
            {
                "id": "governing-law",
                "title": "27. Governing law and jurisdiction",
                "navTitle": "",
                "html": "<p>These Terms are governed by the laws of Victoria, Australia, and the laws of the Commonwealth of Australia applicable there.</p><p>You submit to the non-exclusive jurisdiction of the courts of Victoria, Australia and any courts competent to hear appeals from those courts.</p>"
            },
            {
                "id": "entire-agreement",
                "title": "Entire agreement",
                "navTitle": "",
                "html": "<p>These Terms, together with our posted policies and any other terms expressly incorporated by reference, form the entire agreement between you and us relating to the Services and supersede any prior understandings relating to the same subject matter.</p>"
            }
        ]
    },
    "refunds": {
        "title": "Refunds & Returns Policy",
        "intro": "Clear guidelines on order cancellations, returns, and remedies for research products.",
        "notice": "",
        "sections": [
            {
                "id": "research",
                "title": "Research Use Products",
                "navTitle": "",
                "html": "<p>Due to the sensitive nature of lyophilised research compounds, Solatide Biosciences operates under strict quality control and chain-of-custody protocols. Please review our refund and returns policy below.</p>"
            },
            {
                "id": "unpaid",
                "title": "Automatic Order Cancellation for Unpaid Orders",
                "navTitle": "",
                "html": "<p>Orders placed using manual payment methods (PayID or bank transfer) must be paid within <strong>15 minutes</strong> of order placement. Unpaid orders are automatically cancelled and items returned to stock. No refund is required as payment was never processed.</p>"
            },
            {
                "id": "no-returns",
                "title": "No Returns Policy",
                "navTitle": "",
                "html": "<p>For safety, quality, and contamination reasons, we cannot accept returns on any products once they have left our facility. We cannot verify temperature stability or environmental conditions after dispatch, so all sales of laboratory reagents are final.</p>"
            },
            {
                "id": "change-of-mind",
                "title": "Change of Mind",
                "navTitle": "",
                "html": "<p>We do not offer refunds for buyer's remorse or change of mind. Our products are specialized research compounds supplied strictly for in-vitro laboratory use.</p>"
            },
            {
                "id": "damaged",
                "title": "Damaged or Incorrect Orders",
                "navTitle": "",
                "html": "<p>If you receive a product that is physically damaged in transit (compromised vial integrity) or you receive the incorrect item, contact us within <strong>48 hours of delivery</strong>.</p><p>You must provide:</p><ul><li>Your order number</li><li>Clear photographic evidence of the damaged product</li><li>Clear photographic evidence of the shipping box</li></ul><p>Once verified, you will receive either a full replacement or full refund (your choice). Approved refunds are processed within 7-14 business days to the original payment method.</p>"
            },
            {
                "id": "import",
                "title": "Import Regulations & Customs",
                "navTitle": "",
                "html": "<p>It is the buyer's sole responsibility to ensure that purchase and importation of research compounds comply with local, state, or national regulations.</p><p>Solatide Biosciences is not liable for, and will not issue refunds for:</p><ul><li>Orders delayed, seized, or destroyed by customs authorities</li><li>Orders refused due to local import regulations</li><li>Import duties, taxes, or fees imposed by your country</li></ul>"
            },
            {
                "id": "carrier-delays",
                "title": "Carrier Delays & Non-Delivery",
                "navTitle": "",
                "html": "<p>If your order does not arrive within the expected timeframe, contact our support team. While we are not liable for standard carrier delays or incorrect delivery addresses, we will investigate missing parcels with the courier on a case-by-case basis.</p>"
            },
            {
                "id": "refuse-orders",
                "title": "Right to Refuse Orders",
                "navTitle": "",
                "html": "<p>Solatide Biosciences reserves the right to refuse or cancel any order at our discretion. If we suspect an order is intended for human consumption, clinical use, or any purpose other than legitimate in-vitro laboratory research, the order will be immediately cancelled and fully refunded.</p>"
            },
            {
                "id": "contact",
                "title": "Contact Support",
                "navTitle": "",
                "html": "<p>For all order enquiries, <a href=\"/pages/contact-us\">contact our team</a> via Telegram or email. Please have your order number ready for faster processing.</p>"
            }
        ]
    }
};

/** Hub list order, names and storefront addresses (also used for "View page" links). */
export const POLICY_PAGE_META = [
    { key: 'terms', name: 'Terms of Services', path: '/pages/terms-of-services' },
    { key: 'shipping', name: 'Shipping Policy', path: '/pages/shipping-policy' },
    { key: 'refunds', name: 'Returns & Refunds', path: '/pages/refund-policy' },
    { key: 'privacy', name: 'Privacy Policy', path: '/pages/privacy-policy' },
];
