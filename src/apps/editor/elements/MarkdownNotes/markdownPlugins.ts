/** A node of the markdown tree, as far as replacing it with its source goes. */
interface MarkdownNode {
    type: string;
    position?: { start: { offset?: number }; end: { offset?: number } };
    children?: MarkdownNode[];
    value?: string;
}

/** Blocks shown as their source: tables, which would overflow the notes, and the definitions of links and footnotes. */
const BLOCKS_AS_TEXT = new Set(['table', 'definition', 'footnoteDefinition']);

/** Inline nodes shown as their source: links and images of every kind, and footnote references. */
const INLINES_AS_TEXT = new Set([
    'link',
    'linkReference',
    'image',
    'imageReference',
    'footnoteReference',
]);

/**
 * A remark plugin showing tables, links, images and footnotes as the text they're written in:
 * the notes support none of them.
 */
export function remarkAsSourceText() {
    const replaceNodes = (node: MarkdownNode, source: string) => {
        node.children = node.children?.map((child) => {
            const isBlock = BLOCKS_AS_TEXT.has(child.type);
            if (
                !(isBlock || INLINES_AS_TEXT.has(child.type)) ||
                !child.position
            ) {
                replaceNodes(child, source);
                return child;
            }
            const { start, end } = child.position;
            const text: MarkdownNode = {
                type: 'text',
                position: child.position,
                value: source.slice(start.offset, end.offset),
            };
            return isBlock
                ? {
                      type: 'paragraph',
                      position: child.position,
                      children: [text],
                  }
                : text;
        });
    };
    return (tree: MarkdownNode, file: { value: unknown }) =>
        replaceNodes(tree, String(file.value));
}

/** A node of the HTML tree react-markdown renders, as far as source offsets go. */
interface HtmlNode {
    type: string;
    properties?: Record<string, unknown>;
    position?: { start: { offset?: number }; end: { offset?: number } };
    children?: HtmlNode[];
}

/** A rehype plugin writing where each element starts and ends in the markdown as `data-source-start` and `data-source-end`. */
export function rehypeSourceOffsets() {
    const markElement = (node: HtmlNode) => {
        if (node.type === 'element' && node.position) {
            node.properties = {
                ...node.properties,
                dataSourceStart: node.position.start.offset,
                dataSourceEnd: node.position.end.offset,
            };
        }
        node.children?.forEach(markElement);
    };
    return markElement;
}
