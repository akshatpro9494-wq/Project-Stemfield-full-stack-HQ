import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home, Search } from 'lucide-react';
import {
  Button,
  Card,
  Container,
  LinkButton,
  Section,
} from '../../components/ui/Primitives';

export function NotFoundPage() {
  const [quickQuery, setQuickQuery] = useState('');

  return (
    <Section tone="ivory">
      <Container>
        <div className="max-w-2xl mx-auto py-8 lg:py-16 space-y-6">
          <p className="type-kicker text-[var(--sf-green)]">HTTP 404 · Page Not Found</p>
          <h1 className="type-page text-[var(--fg-primary)]">
            The requested record or page could not be found.
          </h1>
          <p className="text-[var(--fg-secondary)] leading-relaxed">
            The route or identifier may have been archived, renamed, or does not exist in our
            published directory. You can return to the corporate overview or search published
            resources below.
          </p>

          <Card>
            <form
              action="/search"
              method="get"
              className="flex flex-col sm:flex-row gap-3"
              role="search"
              aria-label="Search site from 404 page"
            >
              <label htmlFor="notfound-search" className="sr-only">
                Search Stemfield Eduventures
              </label>
              <input
                id="notfound-search"
                name="q"
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search solutions, institutions, insights..."
                className="min-h-[44px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
              />
              <Button type="submit">
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search</span>
              </Button>
            </form>
          </Card>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <LinkButton to="/" variant="primary">
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Return Home</span>
            </LinkButton>
            <LinkButton to="/ecosystem" variant="secondary">
              <span>Explore Ecosystem</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <Link
              to="/contact"
              className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 px-2 py-2"
            >
              Contact Corporate Desk
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
