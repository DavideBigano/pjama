import { type ComponentProps, useRef } from 'react';
import type { ExtraProps } from 'react-markdown';
import { useCopy } from '../../hooks/useCopy';
import { CopyIcon } from '../../icons/icons';
import { IconButton } from '../IconButton/IconButton';
import styles from './CodeBlock.module.css';

const OUTCOME_TEXT = { copied: 'Copied', failed: 'Copy failed' } as const;

type CodeBlockProps = ComponentProps<'pre'> & ExtraProps;

/** A fenced code block, under its language if set, with a button in its corner copying its code. */
export function CodeBlock({ node, children, ...props }: CodeBlockProps) {
    const pre = useRef<HTMLPreElement>(null);
    const { outcome, copyText } = useCopy();
    const language = findLanguage(node);

    return (
        <div className={styles.block}>
            {language && <div className={styles.language}>{language}</div>}
            <div className={styles.actions}>
                {outcome && (
                    <span role="status" className={styles.outcome}>
                        {OUTCOME_TEXT[outcome]}
                    </span>
                )}
                <IconButton
                    icon={CopyIcon}
                    label="Copy code"
                    onClick={() =>
                        copyText(
                            pre.current?.textContent?.replace(/\n$/, '') ?? '',
                        )
                    }
                />
            </div>
            <pre {...props} ref={pre} className={styles.code}>
                {children}
            </pre>
        </div>
    );
}

/** The language a code block names after its opening fence, e.g. `ts`. */
function findLanguage(node: ExtraProps['node']): string | undefined {
    const code = node?.children[0];
    const className = code?.type === 'element' && code.properties.className;
    if (!Array.isArray(className)) {
        return undefined;
    }
    const languageClass = className.find(
        (name): name is string =>
            typeof name === 'string' && name.startsWith('language-'),
    );
    return languageClass?.slice('language-'.length);
}
