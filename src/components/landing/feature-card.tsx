// AUD-07: sem estado nem evento — renderiza no servidor junto com a landing.
interface FeatureCardProps {
    title: string;
    description: string;
    tag?: string;
}

export function FeatureCard({ title, description, tag }: FeatureCardProps) {
    return (
        <div className="rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong">
            {tag && (
                <span className="inline-block text-[11px] uppercase tracking-wider text-muted mb-1.5 font-semibold">
                    {tag}
                </span>
            )}

            <h3 className="text-sm font-semibold text-foreground">
                {title}
            </h3>

            <p className="mt-1.5 text-xs text-muted leading-relaxed">
                {description}
            </p>
        </div>
    );
}
