-- =========================================
-- 1. UUID EXTENSION
-- =========================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- =========================================
-- 2. LEADS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(150) NOT NULL,

    phone VARCHAR(30) NOT NULL,

    normalized_phone VARCHAR(20) NOT NULL UNIQUE,

    email VARCHAR(255),

    source VARCHAR(20) NOT NULL
        CHECK (
            source IN (
                'website',
                'instagram',
                'facebook',
                'phone',
                'referral'
            )
        ),

    budget NUMERIC(15, 2)
        CHECK (budget IS NULL OR budget >= 0),

    looking_for TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'new'
        CHECK (
            status IN (
                'new',
                'contacted',
                'qualified',
                'closed_won',
                'closed_lost'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 3. LEAD NOTES TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS public.lead_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    lead_id UUID NOT NULL
        REFERENCES public.leads(id)
        ON DELETE CASCADE,

    note TEXT NOT NULL
        CHECK (length(trim(note)) > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 4. DATABASE INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_leads_status
ON public.leads(status);

CREATE INDEX IF NOT EXISTS idx_leads_source
ON public.leads(source);

CREATE INDEX IF NOT EXISTS idx_leads_created_at
ON public.leads(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_status_created
ON public.leads(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lead_notes_lead_id
ON public.lead_notes(lead_id);


-- =========================================
-- 5. UPDATED_AT TRIGGER
-- =========================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER trigger_leads_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


-- =========================================
-- 6. ROW LEVEL SECURITY
-- =========================================

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;