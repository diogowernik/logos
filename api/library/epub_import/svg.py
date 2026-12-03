"""Adapt inline SVG to the image/text subset supported by Markdown."""


def image_reference(tag):
    return tag.get("src") if tag.name == "img" else tag.get("href") or tag.get("xlink:href")


def inline_svg_to_html(soup, href, warnings):
    for svg in list(soup.find_all("svg")):
        if svg.find_parent("svg"):
            continue
        replacement = soup.new_tag("span")
        if svg.get("id"):
            replacement["id"] = svg["id"]
        description = svg.find("title") or svg.find("desc")
        description = description.get_text(" ", strip=True) if description else ""
        for node in svg.find_all(["image", "text"]):
            if node.name == "image":
                reference = image_reference(node)
                if not reference:
                    continue
                item = soup.new_tag("img", src=reference, alt=description)
            else:
                item = soup.new_tag("span")
                item.string = node.get_text(" ", strip=True)
            if node.get("id"):
                item["id"] = node["id"]
            replacement.append(item)
            replacement.append(" ")
        supported = {"svg", "g", "a", "image", "text", "tspan", "title", "desc"}
        if not replacement.contents or any(tag.name not in supported for tag in svg.find_all()):
            warnings.append({"code": "inline_svg_simplified", "href": href})
            if not replacement.contents:
                replacement.string = description or "[Ilustração vetorial não convertida]"
        svg.replace_with(replacement)
