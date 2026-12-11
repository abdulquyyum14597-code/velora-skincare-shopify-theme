#!/usr/bin/env python3
"""Set up the Velora dev store from products.csv via `shopify store execute`.

Idempotent-ish: metafield definitions that exist are skipped, products are upserted by handle (productSet).
Run: python3 tools/shopify_setup.py [step ...]  steps: defs products publish pages menus discounts theme
"""
import csv, json, os, subprocess, sys, tempfile
from collections import OrderedDict

STORE = "velora-sfh3jrd4.myshopify.com"
THEME_ID = "gid://shopify/OnlineStoreTheme/191832588516"
CLI = os.environ.get("SHOPIFY_CLI", "shopify")  # path to the Shopify CLI
ENV = dict(os.environ, CI="1")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def gql(query, variables=None, mutate=False):
    query = " ".join(query.split())  # one line: shopify.cmd on Windows drops everything after a newline
    args = [CLI, "store", "execute", "-s", STORE, "--no-input", "-j", "-q", query]
    tmp = None
    if variables is not None:
        tmp = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False)
        json.dump(variables, tmp)
        tmp.close()
        args += ["--variable-file", tmp.name]
    if mutate:
        args.append("--allow-mutations")
    out = subprocess.run(args, capture_output=True, text=True, env=ENV)
    if tmp:
        os.unlink(tmp.name)
    text = out.stdout
    start = text.find('\n{\n')
    body = text[start + 1:] if start >= 0 else text[text.find('{'):]
    try:
        data = json.loads(body)
    except Exception:
        sys.exit(f"bad output:\n{out.stdout[-2000:]}\n{out.stderr[-2000:]}")
    if data.get("errors"):
        print("GRAPHQL ERRORS:", json.dumps(data["errors"])[:1500])
    return data.get("data") or {}


MF = OrderedDict([
    ("shape", ("Shape", "single_line_text_field")),
    ("tint", ("Tint", "color")),
    ("step", ("Step", "number_integer")),
    ("step_name", ("Step name", "single_line_text_field")),
    ("size", ("Size", "single_line_text_field")),
    ("tagline", ("Tagline", "single_line_text_field")),
    ("key_ingredients", ("Key ingredients", "list.single_line_text_field")),
    ("how_to_use", ("How to use", "multi_line_text_field")),
    ("inci", ("Ingredients INCI", "multi_line_text_field")),
    ("clinical", ("Clinical results", "multi_line_text_field")),
    ("rating", ("Rating", "number_decimal")),
    ("review_count", ("Review count", "number_integer")),
    ("downsell", ("Downsell", "single_line_text_field")),
    ("post_add", ("Post-add offer", "single_line_text_field")),
    ("bundle", ("Bundle", "single_line_text_field")),
    ("complements", ("Complements", "single_line_text_field")),
    ("includes", ("Includes", "single_line_text_field")),
    ("label", ("Bottle label", "single_line_text_field")),
])


def step_defs():
    have = gql('{ metafieldDefinitions(first:50, ownerType:PRODUCT, namespace:"dew"){ nodes { key } } }')
    have = {n["key"] for n in have["metafieldDefinitions"]["nodes"]}
    m = """mutation($d: MetafieldDefinitionInput!){ metafieldDefinitionCreate(definition:$d){
        createdDefinition { key } userErrors { field message code } } }"""
    for key, (name, typ) in MF.items():
        if key in have:
            continue
        r = gql(m, {"d": {"name": name, "namespace": "dew", "key": key, "type": typ, "ownerType": "PRODUCT",
                          "access": {"storefront": "PUBLIC_READ"}}}, mutate=True)
        print("def", key, r["metafieldDefinitionCreate"]["userErrors"] or "ok")


def location_id():
    return gql('{ locations(first:1){ nodes { id name } } }')["locations"]["nodes"][0]["id"]


def read_products():
    rows = list(csv.DictReader(open(os.path.join(HERE, "products.csv"), encoding="utf-8")))
    prods = OrderedDict()
    for r in rows:
        h = r["Handle"]
        if h not in prods:
            prods[h] = {"head": r, "variants": [], "images": []}
        p = prods[h]
        if r["Option1 Value"]:
            p["variants"].append(r)
        if r["Image Src"]:
            p["images"].append((int(r["Image Position"] or 99), r["Image Src"], r["Image Alt Text"]))
    return prods


def step_products():
    loc = location_id()
    m = """mutation($input: ProductSetInput!){ productSet(synchronous:true, input:$input){
        product { id handle } userErrors { field message code } } }"""
    for h, p in read_products().items():
        r0 = p["head"]
        opt = r0["Option1 Name"] or "Title"
        values = [v["Option1 Value"] for v in p["variants"]]
        variants = []
        for v in p["variants"]:
            vi = {
                "optionValues": [{"optionName": opt, "name": v["Option1 Value"]}],
                "price": v["Variant Price"],
                "sku": v["Variant SKU"] or None,
                "inventoryPolicy": "CONTINUE" if v["Variant Inventory Policy"] == "continue" else "DENY",
                "taxable": v["Variant Taxable"].upper() != "FALSE",
                "inventoryItem": {"tracked": v["Variant Inventory Tracker"] == "shopify",
                                  "requiresShipping": v["Variant Requires Shipping"].upper() != "FALSE",
                                  **({"cost": v["Cost per item"]} if v["Cost per item"] else {}),
                                  **({"measurement": {"weight": {"value": float(v["Variant Grams"]), "unit": "GRAMS"}}}
                                     if v["Variant Grams"] else {})},
            }
            if v["Variant Compare At Price"]:
                vi["compareAtPrice"] = v["Variant Compare At Price"]
            if v["Variant Inventory Tracker"] == "shopify" and v["Variant Inventory Qty"]:
                vi["inventoryQuantities"] = [{"locationId": loc, "name": "available",
                                              "quantity": int(v["Variant Inventory Qty"])}]
            variants.append(vi)
        mfs = []
        for key, (name, typ) in MF.items():
            col = f"{name} (product.metafields.dew.{key})"
            val = r0.get(col, "")
            if val:
                mfs.append({"namespace": "dew", "key": key, "type": typ, "value": val})
        files = [{"originalSource": src, "alt": alt, "contentType": "IMAGE"}
                 for _, src, alt in sorted(p["images"])]
        inp = {
            "handle": h, "title": r0["Title"], "descriptionHtml": r0["Body (HTML)"], "vendor": r0["Vendor"],
            "productType": r0["Type"], "tags": [t.strip() for t in r0["Tags"].split(",") if t.strip()],
            "status": (r0["Status"] or "active").upper(),
            "seo": {"title": r0["SEO Title"] or None, "description": r0["SEO Description"] or None},
            "productOptions": [{"name": opt, "values": [{"name": x} for x in values]}],
            "variants": variants, "metafields": mfs, "files": files,
        }
        existing = gql('query($h:String!){ productByHandle(handle:$h){ id } }', {"h": h}).get("productByHandle")
        if existing:
            inp["id"] = existing["id"]
            inp.pop("files")  # don't duplicate media on re-runs
        r = gql(m, {"input": inp}, mutate=True)
        res = r.get("productSet") or {}
        print("product", h, res.get("userErrors") or (res.get("product") or {}).get("id"))


def step_publish():
    pubs = gql('{ publications(first:20){ nodes { id name } } }')["publications"]["nodes"]
    online = [p["id"] for p in pubs if p["name"] in ("Online Store",)]
    print("publications", [p["name"] for p in pubs])
    ids = gql('{ products(first:50){ nodes { id handle } } }')["products"]["nodes"]
    m = """mutation($id:ID!, $input:[PublicationInput!]!){ publishablePublish(id:$id, input:$input){
        userErrors { field message } } }"""
    for p in ids:
        r = gql(m, {"id": p["id"], "input": [{"publicationId": x} for x in online]}, mutate=True)
        print("publish", p["handle"], r["publishablePublish"]["userErrors"] or "ok")


def step_pages():
    have = {p["handle"] for p in gql('{ pages(first:50){ nodes { handle } } }')["pages"]["nodes"]}
    m = """mutation($page: PageCreateInput!){ pageCreate(page:$page){ page { id handle } userErrors { field message } } }"""
    pages = [
        ("skin-quiz", "Skin quiz", "skin-quiz", "<p>Four questions, two minutes. We match a routine to your skin.</p>"),
        ("shipping-returns", "Shipping & returns", None,
         "<p>Free shipping on orders over $60. Orders placed before 2 pm ET ship the same business day. "
         "Use it all for 60 days; if it isn't working, we refund it, even if the bottle is empty.</p>"),
        ("about", "Our story", None,
         "<p>Dew Theory makes three-step, fragrance-free barrier-repair skincare. Ceramides in the ratio your "
         "skin makes them, nothing that stings.</p>"),
    ]
    for handle, title, suffix, body in pages:
        if handle in have:
            continue
        page = {"title": title, "handle": handle, "body": body, "isPublished": True}
        if suffix:
            page["templateSuffix"] = suffix
        r = gql(m, {"page": page}, mutate=True)
        print("page", handle, r["pageCreate"]["userErrors"] or "ok")


def step_menus():
    menus = {m["handle"]: m for m in gql('{ menus(first:20){ nodes { id handle title } } }')["menus"]["nodes"]}
    prods = {p["handle"]: p["id"] for p in gql('{ products(first:50){ nodes { id handle } } }')["products"]["nodes"]}
    pages = {p["handle"]: p["id"] for p in gql('{ pages(first:50){ nodes { id handle } } }')["pages"]["nodes"]}
    all_coll = gql('{ collections(first:50){ nodes { id handle } } }')["collections"]["nodes"]

    def http(title, url):
        return {"title": title, "type": "HTTP", "url": url}

    main = [
        http("Shop all", "/collections/all"),
        {"title": "The Routine", "type": "PRODUCT", "resourceId": prods["the-routine"]},
        http("Ingredients", "/#ingredients"),
        {"title": "Skin quiz", "type": "PAGE", "resourceId": pages["skin-quiz"]},
        http("Reviews", "/#reviews"),
    ]
    footer = [
        http("Shop all", "/collections/all"),
        {"title": "Our story", "type": "PAGE", "resourceId": pages["about"]},
        {"title": "Shipping & returns", "type": "PAGE", "resourceId": pages["shipping-returns"]},
        {"title": "Skin quiz", "type": "PAGE", "resourceId": pages["skin-quiz"]},
    ]
    upd = """mutation($id:ID!, $title:String!, $items:[MenuItemUpdateInput!]!){ menuUpdate(id:$id, title:$title, items:$items){
        menu { handle } userErrors { field message } } }"""
    cre = """mutation($title:String!, $handle:String!, $items:[MenuItemCreateInput!]!){ menuCreate(title:$title, handle:$handle, items:$items){
        menu { handle } userErrors { field message } } }"""
    for handle, title, items in (("main-menu", "Main menu", main), ("footer", "Footer menu", footer)):
        if handle in menus:
            r = gql(upd, {"id": menus[handle]["id"], "title": title, "items": items}, mutate=True)
            print("menu", handle, r["menuUpdate"]["userErrors"] or "updated")
        else:
            r = gql(cre, {"title": title, "handle": handle, "items": items}, mutate=True)
            print("menu", handle, r["menuCreate"]["userErrors"] or "created")


def gift_eligible_collection():
    """Smart collection of everything except the gift: what counts toward the free mini."""
    have = {c["handle"]: c["id"] for c in gql('{ collections(first:50){ nodes { id handle } } }')["collections"]["nodes"]}
    if "gift-eligible" in have:
        return have["gift-eligible"]
    r = gql("""mutation($c: CollectionInput!){ collectionCreate(input:$c){ collection { id } userErrors { field message } } }""",
            {"c": {"title": "Counts toward the free mini", "handle": "gift-eligible",
                   "descriptionHtml": "<p>Every product except the gift itself. Not published; used by the gift discount.</p>",
                   "ruleSet": {"appliedDisjunctively": False, "rules": [
                       {"column": "TYPE", "relation": "NOT_EQUALS", "condition": "Gift"}]}}}, mutate=True)
    return r["collectionCreate"]["collection"]["id"]


def step_discounts():
    have = {n["discount"]["title"] for n in
            gql('{ discountNodes(first:50){ nodes { discount { ... on DiscountAutomaticBasic { title } ... on DiscountCodeBasic { title } ... on DiscountAutomaticBxgy { title } } } } }')
            ["discountNodes"]["nodes"] if n.get("discount")}
    gift = gql('query{ productByHandle(handle:"overnight-mask-mini"){ id } }')["productByHandle"]["id"]
    start = "2026-12-01T00:00:00Z"
    comb = {"orderDiscounts": True, "productDiscounts": False, "shippingDiscounts": True}
    auto = """mutation($d: DiscountAutomaticBasicInput!){ discountAutomaticBasicCreate(automaticBasicDiscount:$d){
        automaticDiscountNode { id } userErrors { field message } } }"""
    code = """mutation($d: DiscountCodeBasicInput!){ discountCodeBasicCreate(basicCodeDiscount:$d){
        codeDiscountNode { id } userErrors { field message } } }"""
    bxgy = """mutation($d: DiscountAutomaticBxgyInput!){ discountAutomaticBxgyCreate(automaticBxgyDiscount:$d){
        automaticDiscountNode { id } userErrors { field message } } }"""
    # The gift is Buy X Get Y: an "amount off products" discount measures its minimum against the discounted
    # product alone (a $14 mini never reaches $90), so the threshold sits on what the customer buys.
    elig = gift_eligible_collection()
    jobs = [
        ("Free Overnight Mask Mini", bxgy, {
            "title": "Free Overnight Mask Mini", "startsAt": start, "combinesWith": comb, "usesPerOrderLimit": "1",
            "customerBuys": {"value": {"amount": "90.00"}, "items": {"collections": {"add": [elig]}}},
            "customerGets": {"value": {"discountOnQuantity": {"quantity": "1", "effect": {"percentage": 1.0}}},
                             "items": {"products": {"productsToAdd": [gift]}}}}),
        ("15% off orders over $150", auto, {
            "title": "15% off orders over $150", "startsAt": start,
            "combinesWith": {"orderDiscounts": False, "productDiscounts": True, "shippingDiscounts": True},
            "minimumRequirement": {"subtotal": {"greaterThanOrEqualToSubtotal": "150.00"}},
            "customerGets": {"value": {"percentage": 0.15}, "items": {"all": True}}}),
        ("DEW10", code, {
            "title": "DEW10", "code": "DEW10", "startsAt": start, "appliesOncePerCustomer": True,
            "combinesWith": {"orderDiscounts": False, "productDiscounts": True, "shippingDiscounts": True},
            "customerSelection": {"all": True},
            "customerGets": {"value": {"percentage": 0.10}, "items": {"all": True}}}),
    ]
    for title, m, d in jobs:
        if title in have:
            print("discount", title, "exists")
            continue
        r = gql(m, {"d": d}, mutate=True)
        key = {id(auto): "discountAutomaticBasicCreate", id(bxgy): "discountAutomaticBxgyCreate", id(code): "discountCodeBasicCreate"}[id(m)]
        print("discount", title, r[key]["userErrors"] or "ok")


def step_theme():
    r = gql("""mutation($id:ID!){ themePublish(id:$id){ theme { id name role } userErrors { field message } } }""",
            {"id": THEME_ID}, mutate=True)
    print("theme", r["themePublish"])


STEPS = {"defs": step_defs, "products": step_products, "publish": step_publish, "pages": step_pages,
         "menus": step_menus, "discounts": step_discounts, "theme": step_theme}

if __name__ == "__main__":
    for s in (sys.argv[1:] or list(STEPS)):
        print(f"== {s}")
        STEPS[s]()
