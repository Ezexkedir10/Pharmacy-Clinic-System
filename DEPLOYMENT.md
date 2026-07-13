# Deployment Guide for Pharmacy & Clinic Management System

This guide covers deploying the application to production environments.

## Quick Start with Vercel

Vercel is the recommended platform for deploying this Next.js application.

### Prerequisites

1. **GitHub Repository**
   - Push your code to GitHub (public or private)
   - Ensure all changes are committed

2. **Neon Database**
   - Create a project on [neon.tech](https://neon.tech)
   - Note your `DATABASE_URL`

3. **Vercel Account**
   - Sign up at [vercel.com](https://vercel.com)
   - Connect your GitHub account

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Pharmacy management system"

# Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/pharmacy-management.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your repository from GitHub
4. Click "Import"

### Step 3: Configure Environment Variables

On the Vercel configuration page, add the following environment variables:

| Variable | Value | Notes |
|----------|-------|-------|
| `DATABASE_URL` | `postgresql://user:password@host/database` | From Neon dashboard |
| `BETTER_AUTH_SECRET` | Generate with: `openssl rand -base64 32` | Must be 32+ chars, secure random string |
| `BETTER_AUTH_URL` | Leave empty or your production domain | Vercel will set this automatically |

### Step 4: Deploy

1. Click "Deploy"
2. Wait for build to complete (usually 2-3 minutes)
3. You'll receive a production URL like `https://your-app.vercel.app`

### Step 5: Test Production

1. Visit your production URL
2. Sign up a test account
3. Add a test patient and medicine
4. Verify all features work

## Environment Variables Reference

### Required for Production

```env
# Database connection
DATABASE_URL=postgresql://user:password@neon.tech/dbname

# Authentication secret (generate: openssl rand -base64 32)
BETTER_AUTH_SECRET=<generate-new-secure-secret>

# Auth URL (Vercel sets this automatically, or use your domain)
BETTER_AUTH_URL=https://your-app.vercel.app
```

### Optional

```env
# For custom domain (if not using vercel.app)
NEXT_PUBLIC_APP_URL=https://yourdomain.com

# For production debugging (not recommended)
DEBUG=false
```

## Database Considerations

### Connection Pooling

Neon provides automatic connection pooling. For production:

1. Use the "Pooled connection" URL from Neon dashboard
2. Connection limit is set to 15 by default
3. Monitor connections in Neon dashboard

### Backups

Neon includes automated backups:
- Daily backups retained for 7 days
- Configure retention in Neon dashboard
- Restore point-in-time within retention period

### Scaling

For higher load:
1. Upgrade Neon compute size in dashboard
2. Vercel scales frontend automatically
3. Monitor database performance in Neon metrics

## Continuous Deployment

### Automatic Deployments

Every push to `main` branch triggers automatic deployment:

1. Vercel builds the application
2. Runs type checking and linting
3. Deploys to production if successful
4. Previous versions available for rollback

### Manual Rollback

If deployment fails:

1. Go to Vercel dashboard
2. Select your project
3. Go to "Deployments" tab
4. Click "Rollback" on previous successful deployment

## Performance Optimization

### CDN & Caching

- Vercel Edge Network automatically caches static assets
- Next.js automatic code splitting optimizes bundle size
- Database queries cached with React Server Components

### Database Query Optimization

Monitor slow queries in Neon dashboard:
1. Go to Neon Project → Monitoring
2. View query execution times
3. Add indexes if needed for frequently filtered columns

## Security Checklist

- [ ] `BETTER_AUTH_SECRET` is unique and secure
- [ ] Database URL uses strong password
- [ ] No secrets committed to git
- [ ] HTTPS enforced (automatic on Vercel)
- [ ] CORS configured for your domain
- [ ] Rate limiting enabled (optional: add Vercel Edge Middleware)

## Monitoring & Logging

### Vercel Dashboard

1. **Build & Deployments**: View build logs and deployment history
2. **Function Performance**: Monitor API route performance
3. **Error Reporting**: View production errors

### Neon Console

1. **Query Performance**: View slow queries
2. **Connections**: Monitor active connections
3. **Storage**: Check database size usage

## Troubleshooting

### Build Fails with "Module not found"

```
Error: Can't resolve '@/components/ui/...'
```

**Solution:**
```bash
# Rebuild shadcn components locally
pnpm dlx shadcn@latest add button card input label --overwrite -y

# Push changes
git add .
git commit -m "Rebuild shadcn components"
git push
```

### "Unauthorized" Errors in Production

```
Error: Unauthorized
```

**Solution:**
1. Verify `BETTER_AUTH_SECRET` is set in Vercel environment
2. Check `BETTER_AUTH_URL` matches production domain
3. Clear browser cookies and try again
4. Restart deployment

### Database Connection Timeout

```
Error: ECONNREFUSED or ETIMEDOUT
```

**Solution:**
1. Check `DATABASE_URL` is correct in Vercel
2. Verify Neon project is active (go to neon.tech dashboard)
3. Check IP whitelist (Neon: Settings → IP Whitelist → Allow all)
4. Restart Neon compute (Neon: Project → Compute → Restart)

### High Database Latency

**Solution:**
1. Upgrade Neon compute size
2. Ensure Vercel region matches database region
3. Analyze and optimize slow queries
4. Implement caching for frequently accessed data

## Scaling to Production

### Stage 1: Soft Launch (100-500 users)

- Monitor error rates daily
- Check database performance metrics
- Gather user feedback
- Default Neon and Vercel configurations sufficient

### Stage 2: Growth (500-5,000 users)

- Upgrade Neon to larger compute
- Consider read replicas for read-heavy workloads
- Implement caching strategy
- Set up monitoring alerts

### Stage 3: Enterprise (5,000+ users)

- Dedicated Neon compute with custom resources
- Multiple database read replicas
- Advanced caching (Redis)
- Custom domain with CDN
- Dedicated support

## Cost Estimation

### Free Tier (Suitable for Dev/Testing)

- Vercel: Free (limited builds/bandwidth)
- Neon: Free (256 MB storage, 0.5 CPU)
- **Estimated Monthly Cost: $0**

### Starter Tier (Suitable for Small Clinic)

- Vercel: ~$20/month (Pro)
- Neon: ~$50/month (Starter compute + storage)
- **Estimated Monthly Cost: $70**

### Production Tier (Suitable for Large Clinic/Hospital)

- Vercel: ~$50/month (Pro or higher)
- Neon: ~$200/month (Business compute + storage)
- **Estimated Monthly Cost: $250**

## Support

### Vercel Support
- Documentation: [vercel.com/docs](https://vercel.com/docs)
- Community: [GitHub Discussions](https://github.com/vercel/next.js/discussions)

### Neon Support
- Documentation: [neon.tech/docs](https://neon.tech/docs)
- Slack Community: [Discord](https://discord.gg/neon)

### v0 Generated Project
- Issues: [vercel.com/help](https://vercel.com/help)

## Post-Deployment Checklist

- [ ] Application loads without errors
- [ ] Sign-up and sign-in work
- [ ] Add patient works
- [ ] Add medicine works
- [ ] Create invoice works
- [ ] Database queries perform well
- [ ] No security warnings in browser console
- [ ] Favicon and metadata display correctly
- [ ] Mobile responsive design works
- [ ] Email notifications configured (optional)
