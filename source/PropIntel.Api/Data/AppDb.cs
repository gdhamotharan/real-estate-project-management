using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace PropIntel.Api.Data;

public class AppDb(DbContextOptions<AppDb> options, CurrentTenant tenant) : IdentityDbContext<AppUser>(options)
{
    /// <summary>The organization whose rows this context reads and writes. Every query is limited to it, see Scope.</summary>
    public string? Tenant => tenant.Code;
    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<DocumentFile> DocumentFiles => Set<DocumentFile>();
    public DbSet<FileEvent> FileEvents => Set<FileEvent>();
    public DbSet<DemoRequest> DemoRequests => Set<DemoRequest>();
    public DbSet<LegalRecord> LegalRecords => Set<LegalRecord>();
    public DbSet<LegalEvent> LegalEvents => Set<LegalEvent>();
    public DbSet<Assessment> Assessments => Set<Assessment>();
    public DbSet<AssessmentEvent> AssessmentEvents => Set<AssessmentEvent>();
    public DbSet<SignInEvent> SignIns => Set<SignInEvent>();
    public DbSet<Integration> Integrations => Set<Integration>();
    public DbSet<ServiceItem> Services => Set<ServiceItem>();
    public DbSet<Holiday> Holidays => Set<Holiday>();
    public DbSet<Person> People => Set<Person>();
    public DbSet<PattaRecord> Pattas => Set<PattaRecord>();
    public DbSet<PattaEvent> PattaEvents => Set<PattaEvent>();
    public DbSet<PropertyChange> PropertyChanges => Set<PropertyChange>();
    public DbSet<Extraction> Extractions => Set<Extraction>();

    /// <summary>Waits until nobody else in this organization holds `key`, and holds it until the transaction ends.
    /// Take the lock of a project before that of a person, so that two requests never wait for each other.</summary>
    public Task Lock(string key) => Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(hashtextextended({Tenant + ":" + key}, 0))");
    /// <summary>The same without waiting: false when somebody else holds it.</summary>
    public async Task<bool> TryLock(string key) => await Database.SqlQuery<bool>($"SELECT pg_try_advisory_xact_lock(hashtextextended({Tenant + ":" + key}, 0)) AS \"Value\"").SingleAsync();

    public DbSet<TemplateSetting> TemplateSettings => Set<TemplateSetting>();
    public DbSet<TemplateDefault> TemplateDefaults => Set<TemplateDefault>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<VerificationRequest> Requests => Set<VerificationRequest>();
    public DbSet<ServiceRequest> ServiceRequests => Set<ServiceRequest>();
    public DbSet<Partner> Partners => Set<Partner>();
    public DbSet<ReferenceItem> Reference => Set<ReferenceItem>();
    public DbSet<FieldVisit> FieldVisits => Set<FieldVisit>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<ReportHistory> ReportHistory => Set<ReportHistory>();
    public DbSet<DocTemplate> DocTemplates => Set<DocTemplate>();
    public DbSet<Draft> Drafts => Set<Draft>();
    public DbSet<TitleInstrument> TitleInstruments => Set<TitleInstrument>();
    public DbSet<TitleHistory> TitleHistory => Set<TitleHistory>();
    public DbSet<DataRoom> DataRooms => Set<DataRoom>();
    public DbSet<RoomLog> RoomLog => Set<RoomLog>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectTypeRow> ProjectTypes => Set<ProjectTypeRow>();
    public DbSet<CatalogueEntry> Catalogue => Set<CatalogueEntry>();
    public DbSet<AttributeDefinition> AttributeDefinitions => Set<AttributeDefinition>();
    public DbSet<PersonAttribute> PersonAttributes => Set<PersonAttribute>();
    public DbSet<ProjectFile> ProjectFiles => Set<ProjectFile>();
    public DbSet<ProjectLog> ProjectLogs => Set<ProjectLog>();
    public DbSet<ProjectLoan> ProjectLoans => Set<ProjectLoan>();
    public DbSet<PlanRecord> Plans => Set<PlanRecord>();
    public DbSet<PlanLog> PlanLogs => Set<PlanLog>();
    public DbSet<FieldPhoto> FieldPhotos => Set<FieldPhoto>();
    public DbSet<CompetitorRecord> Competitors => Set<CompetitorRecord>();
    public DbSet<PricingRequest> PricingRequests => Set<PricingRequest>();
    public DbSet<PricingLog> PricingLogs => Set<PricingLog>();
    public DbSet<PricingSetting> PricingSettings => Set<PricingSetting>();
    public DbSet<PricingImport> PricingImports => Set<PricingImport>();
    public DbSet<PricingPhoto> PricingPhotos => Set<PricingPhoto>();
    public DbSet<LandOpportunity> Opportunities => Set<LandOpportunity>();
    public DbSet<SiteVisit> SiteVisits => Set<SiteVisit>();
    public DbSet<OpportunityBroker> OpportunityBrokers => Set<OpportunityBroker>();
    public DbSet<OpportunityLog> OpportunityLogs => Set<OpportunityLog>();
    public DbSet<LandParcel> LandParcels => Set<LandParcel>();
    public DbSet<OpportunityParcel> OpportunityParcels => Set<OpportunityParcel>();
    public DbSet<SurveyNumber> SurveyNumbers => Set<SurveyNumber>();
    public DbSet<LandOwner> LandOwners => Set<LandOwner>();
    public DbSet<OwnerShare> OwnerShares => Set<OwnerShare>();
    public DbSet<LandLog> LandLogs => Set<LandLog>();
    public DbSet<LandSetting> LandSettings => Set<LandSetting>();
    public DbSet<PricingReport> PricingReports => Set<PricingReport>();

    /// <summary>Numbers for readable ids. Sample records occupy the values below each start.</summary>
    public static readonly (string Name, long Start)[] Sequences =
    [
        ("property_number", 246), ("request_number", 87), ("service_number", 19),
        ("report_number", 1), ("template_number", 1), ("title_number", 1), ("room_number", 1), ("file_number", 1), ("legal_number", 1), ("assessment_number", 1), ("project_number", 1), ("patta_number", 1), ("partner_number", 127), ("project_file_number", 1), ("competitor_number", 1), ("pricing_number", 1), ("pricing_import_number", 1), ("opportunity_number", 1), ("land_parcel_number", 1), ("land_owner_number", 1), ("site_visit_number", 1),
    ];

    public async Task<long> Next(string sequence) =>
        await Database.SqlQueryRaw<long>("SELECT nextval({0}::regclass) AS \"Value\"", sequence).SingleAsync();

    // Dates are kept as text: empty, or year-month-day.
    private static string Day(string column) => $"""("{column}" = '' OR "{column}" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$')""";

    protected override void OnModelCreating(ModelBuilder model)
    {
        base.OnModelCreating(model);
        model.Entity<AppUser>(e => 
        {
            e.HasIndex(x => new { x.TenantId, x.NameKey }).IsUnique();
            e.HasOne<Tenant>().WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
            // Before sign-in nobody's organization is known yet, and the platform administrator sees the accounts of all.
            e.HasQueryFilter(x => Tenant == null || x.TenantId == Tenant);
        });
        model.Entity<Tenant>(e => { e.ToTable("tenants"); e.HasKey(x => x.Code); });
        model.Entity<SignInEvent>(e => { e.ToTable("sign_in_log"); e.HasKey(x => x.Seq); e.HasQueryFilter(x => x.TenantId == Tenant); });
        model.Entity<Integration>(e => { e.ToTable("integrations"); e.Property<string>("TenantId"); e.HasKey("TenantId", "Key"); });
        model.Entity<ServiceItem>(e => { e.ToTable("services"); e.Property<string>("TenantId"); e.HasIndex("TenantId", "Name").IsUnique(); });
        model.Entity<TemplateSetting>(e => { e.ToTable("template_settings"); e.Property<string>("TenantId"); e.HasKey("TenantId", "TemplateId"); });
        model.Entity<TemplateDefault>(e => { e.ToTable("template_defaults"); e.Property<string>("TenantId"); e.HasKey("TenantId", "TypeId"); });
        foreach (var (name, start) in Sequences) model.HasSequence<long>(name).StartsAt(start);

        model.Entity<Property>().ToTable("properties");
        model.Entity<Property>().Property(x => x.ParcelId).HasDefaultValue("");
        model.Entity<PropertyChange>(e =>
        {
            e.ToTable("property_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<Property>().WithMany().HasForeignKey(x => x.PropertyId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<VerificationRequest>().ToTable("verification_requests");
        model.Entity<ServiceRequest>().ToTable("service_requests");
        model.Entity<Partner>().ToTable("partners");
        model.Entity<ReferenceItem>(e => { e.ToTable("reference_data"); e.HasKey(x => x.Key); e.Property(x => x.Json).HasColumnType("json"); });
        model.Entity<FieldVisit>(e => { e.ToTable("field_visits"); e.HasKey(x => x.PropertyId); });

        model.Entity<Report>(e =>
        {
            e.ToTable("reports");
            e.HasIndex(x => x.PropertyId);
            // json, not jsonb: the content is shown exactly as it was submitted.
            e.Property(x => x.Snapshot).HasColumnType("json");
        });
        model.Entity<ReportHistory>(e =>
        {
            e.ToTable("report_history");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.ReportId);
            e.HasOne<Report>().WithMany().HasForeignKey(x => x.ReportId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<DocTemplate>().ToTable("doc_templates");
        model.Entity<Draft>(e => { e.ToTable("drafts"); e.HasKey(x => new { x.PropertyId, x.TypeId }); e.Property(x => x.Values).HasColumnType("json"); });

        model.Entity<TitleInstrument>(e => { e.ToTable("title_instruments"); e.HasIndex(x => x.PropertyId); });
        model.Entity<TitleHistory>(e =>
        {
            e.ToTable("title_history");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<TitleInstrument>().WithMany().HasForeignKey(x => x.InstrumentId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<DemoRequest>().ToTable("demo_requests");
        model.Entity<LegalRecord>(e => { e.ToTable("legal_records"); e.HasIndex(x => x.PropertyId); });
        model.Entity<LegalEvent>(e =>
        {
            e.ToTable("legal_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<LegalRecord>().WithMany().HasForeignKey(x => x.RecordId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Assessment>(e => { e.ToTable("assessments"); e.HasIndex(x => x.PropertyId); e.Property(x => x.Data).HasColumnType("json"); });
        model.Entity<AssessmentEvent>(e =>
        {
            e.ToTable("assessment_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<Assessment>().WithMany().HasForeignKey(x => x.AssessmentId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<DocumentFile>(e => { e.ToTable("document_files"); e.HasIndex(x => x.PropertyId); e.HasIndex(x => x.ProjectId); e.HasIndex(x => x.Sha256); });
        model.Entity<FileEvent>(e =>
        {
            e.ToTable("file_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<DocumentFile>().WithMany().HasForeignKey(x => x.FileId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<Project>(e =>
        {
            e.ToTable("projects");
            // A request starts one project.
            e.HasIndex(x => x.RequestId).IsUnique().HasFilter("\"RequestId\" <> ''");
            e.HasMany(x => x.Members).WithOne().HasForeignKey(x => x.ProjectId);
            e.HasMany(x => x.Steps).WithOne().HasForeignKey(x => x.ProjectId);
        });
        model.Entity<AttributeDefinition>(e =>
        {
            e.ToTable("attribute_definitions", t =>
            {
                t.HasCheckConstraint("CK_attribute_definitions_kind", """ "Kind" IN ('skill', 'certification', 'experience', 'feature') """);
                t.HasCheckConstraint("CK_attribute_definitions_value", """ "ValueType" IN ('flag', 'number', 'text', 'date', 'choice') AND ("ValueType" <> 'choice' OR cardinality("Choices") >= 2) """);
            });
            e.HasKey(x => x.Code);
        });
        model.Entity<PersonAttribute>(e =>
        {
            e.ToTable("person_attributes", t => t.HasCheckConstraint("CK_person_attributes_dates",
                $"""{Day("ValidFrom")} AND {Day("ValidTo")} AND ("ValidFrom" = '' OR "ValidTo" = '' OR "ValidFrom" COLLATE "C" <= "ValidTo" COLLATE "C")"""));
            e.HasKey(x => x.Id);
            // So that a match can name the record together with whose it is and which skill it is for.
            e.HasAlternateKey(x => new { x.Id, x.Person, x.Definition });
            e.HasIndex(x => x.Person);
            e.HasOne<AttributeDefinition>().WithMany().HasForeignKey(x => x.Definition).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Extraction>(e =>
        {
            e.ToTable("extractions");
            e.HasIndex(x => x.FileId);
            e.Property(x => x.Result).HasColumnType("json");
            e.HasOne<DocumentFile>().WithMany().HasForeignKey(x => x.FileId).OnDelete(DeleteBehavior.Restrict);
            e.HasMany(x => x.Items).WithOne().HasForeignKey(x => x.ExtractionId);
        });
        model.Entity<ExtractionItem>(e =>
        {
            e.ToTable("extraction_items", t =>
            {
                t.HasCheckConstraint("CK_extraction_items_target", """ "Target" IN ('title', 'legal', 'none') AND "Relation" IN ('mine', 'related', 'share', 'other') """);
                t.HasCheckConstraint("CK_extraction_items_decision", """ "Decision" IN ('', 'Accepted', 'Rejected') AND ("Decision" <> 'Accepted' OR "RecordId" <> '') """);
            });
            e.HasKey(x => new { x.ExtractionId, x.N });
            e.Property(x => x.Original).HasColumnType("json");
        });
        model.Entity<PattaRecord>(e =>
        {
            e.ToTable("pattas", t => t.HasCheckConstraint("CK_pattas_status", """ "Status" IN ('Pending verification', 'Verified', 'Withdrawn') """));
            e.HasIndex(x => x.PropertyId);
            e.Property(x => x.OwnersJson).HasColumnName("Owners").HasColumnType("json");
            e.Property(x => x.LinesJson).HasColumnName("Lines").HasColumnType("json");
            e.HasOne<Property>().WithMany().HasForeignKey(x => x.PropertyId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PattaEvent>(e =>
        {
            e.ToTable("patta_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.PropertyId);
            e.HasOne<PattaRecord>().WithMany().HasForeignKey(x => x.PattaId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Person>(e =>
        {
            e.ToTable("people");
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", "NameKey").IsUnique();
            e.HasIndex(x => x.UserId).IsUnique();
            e.HasOne<AppUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Holiday>(e =>
        {
            e.ToTable("holidays", t => t.HasCheckConstraint("CK_holidays_day", $"""{Day("Day")} AND "Day" <> '' """));
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", "Day").IsUnique();
        });
        model.Entity<ProjectTypeRow>(e => { e.ToTable("project_types"); e.HasKey(x => x.Code); });
        model.Entity<CatalogueEntry>(e =>
        {
            e.ToTable("catalogue", t => t.HasCheckConstraint("CK_catalogue_kind", """ "Kind" IN ('role', 'task') AND "Code" <> '' """));
            e.Property<string>("TenantId");
            e.HasKey("TenantId", "Kind", "Code");
        });
        model.Entity<ProjectMember>(e => { e.ToTable("project_members"); e.HasKey(x => new { x.ProjectId, x.Name, x.Role }); });
        model.Entity<ProjectStep>(e =>
        {
            e.ToTable("project_steps", t =>
            {
                t.HasCheckConstraint("CK_project_steps_days", """ "Days" BETWEEN 0 AND 250 AND "Dated" IN ('', 'auto', 'person', 'clash') """);
                t.HasCheckConstraint("CK_project_steps_stage", """ "Stage" BETWEEN 1 AND 20 """);
                t.HasCheckConstraint("CK_project_steps_status", """ "Status" IN ('Not started', 'In progress', 'Waiting outside', 'Submitted', 'Returned', 'Approved', 'On hold') """);
                t.HasCheckConstraint("CK_project_steps_outside", $"""{Day("OutsideFiledOn")} AND {Day("OutsideExpectedOn")} AND ("Status" <> 'Waiting outside' OR ("OutsideOffice" <> '' AND "OutsideFiledOn" <> ''))""");
                t.HasCheckConstraint("CK_project_steps_dates",
                    $"""{Day("StartOn")} AND {Day("DueOn")} AND ("StartOn" = '' OR ("DueOn" <> '' AND "StartOn" COLLATE "C" <= "DueOn" COLLATE "C"))""");
            });
            e.HasKey(x => new { x.ProjectId, x.Key });
            e.HasIndex(x => x.Assignee);
            e.Property(x => x.Version).IsRowVersion();
            e.HasMany(x => x.StepRoles).WithOne().HasForeignKey(x => new { x.ProjectId, x.StepKey });
            e.HasMany(x => x.Skills).WithOne().HasForeignKey(x => new { x.ProjectId, x.StepKey });
            e.HasMany(x => x.Matches).WithOne().HasForeignKey(x => new { x.ProjectId, x.StepKey });
            e.HasMany(x => x.Checks).WithOne().HasForeignKey(x => new { x.ProjectId, x.StepKey });
        });
        model.Entity<ProjectStepCheck>(e =>
        {
            e.ToTable("project_step_checks", t => t.HasCheckConstraint("CK_project_step_checks_done", $"""{Day("DoneOn")} AND ("DoneBy" = '') = ("DoneOn" = '')"""));
            e.HasKey(x => new { x.ProjectId, x.StepKey, x.Position });
        });
        model.Entity<ProjectStepRole>(e =>
        {
            e.ToTable("project_step_roles", t => t.HasCheckConstraint("CK_project_step_roles_role",
                // Any role of the organization's catalogue; the project manager manages and is never the role of a step.
                """ "Role" <> '' AND "Role" <> 'Project manager' """));
            e.HasKey(x => new { x.ProjectId, x.StepKey, x.Role });
        });
        model.Entity<ProjectStepSkill>(e =>
        {
            e.ToTable("project_step_skills");
            e.HasKey(x => new { x.ProjectId, x.StepKey, x.Role, x.Skill });
            // A need belongs to a role that the step has, and to a skill that is defined.
            e.HasOne<ProjectStepRole>().WithMany().HasForeignKey(x => new { x.ProjectId, x.StepKey, x.Role });
            e.HasOne<AttributeDefinition>().WithMany().HasForeignKey(x => x.Skill).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ProjectStepSkillMatch>(e =>
        {
            e.ToTable("project_step_skill_matches", t => t.HasCheckConstraint("CK_project_step_skill_matches_day", $"""{Day("Day")} AND "Day" <> '' """));
            e.HasKey(x => new { x.ProjectId, x.StepKey, x.Role, x.Skill });
            e.HasOne<ProjectStepSkill>().WithMany().HasForeignKey(x => new { x.ProjectId, x.StepKey, x.Role, x.Skill });
            // The record is of that person and for that skill, and it stays while a step relies on it.
            e.HasOne<PersonAttribute>().WithMany().HasForeignKey(x => new { x.PersonAttributeId, x.Person, x.Skill })
                .HasPrincipalKey(x => new { x.Id, x.Person, x.Definition }).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ProjectLoan>(e =>
        {
            e.ToTable("project_loans");
            e.HasIndex(x => x.ProjectId);
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ProjectFile>(e =>
        {
            e.ToTable("project_files");
            e.HasIndex(x => x.ProjectId);
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ProjectLog>(e =>
        {
            e.ToTable("project_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.ProjectId);
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<PlanRecord>(e =>
        {
            e.ToTable("project_plans");
            e.HasKey(x => x.ProjectId);
            e.Property(x => x.Data).HasColumnType("jsonb");
            e.Property(x => x.Rev).IsConcurrencyToken();
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PlanLog>(e =>
        {
            e.ToTable("plan_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => new { x.ProjectId, x.Seq });
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<FieldPhoto>(e =>
        {
            e.ToTable("field_photos");
            e.HasIndex(x => new { x.ProjectId, x.VisitId });
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<CompetitorRecord>(e =>
        {
            e.ToTable("competitors");
            e.Property(x => x.Data).HasColumnType("jsonb");
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", nameof(CompetitorRecord.NameKey)).IsUnique();
        });

        model.Entity<PricingRequest>(e =>
        {
            e.ToTable("pricing_requests");
            e.Property(x => x.Raw).HasColumnType("jsonb");
            e.Property(x => x.Report).HasColumnType("jsonb");
            e.Property(x => x.Queries).HasColumnType("jsonb").HasDefaultValueSql("'[]'::jsonb");
            e.Property(x => x.ParcelIds).HasDefaultValueSql("'{}'");
            e.Property(x => x.Version).IsRowVersion();
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", nameof(PricingRequest.ReceivedOn));
            e.HasIndex("TenantId", nameof(PricingRequest.LandHead));
            e.HasIndex("TenantId", nameof(PricingRequest.Evaluator));
            e.HasIndex("TenantId", nameof(PricingRequest.ImportKey)).IsUnique().HasFilter("\"ImportKey\" <> ''");
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PricingSetting>(e => { e.ToTable("pricing_settings"); e.Property<string>("TenantId"); e.HasKey("TenantId", nameof(PricingSetting.Key)); e.Property(x => x.Data).HasColumnType("jsonb"); });
        model.Entity<SiteVisit>(e =>
        {
            e.ToTable("site_visits");
            e.Property(x => x.History).HasColumnType("jsonb");
            e.HasIndex(x => x.OpportunityId);
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<LandOpportunity>(e =>
        {
            e.ToTable("land_opportunities");
            e.Property(x => x.Version).IsRowVersion();
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", nameof(LandOpportunity.Status));
            e.HasIndex("TenantId", nameof(LandOpportunity.Name));
            e.HasIndex(x => x.ProjectId).IsUnique().HasFilter("\"ProjectId\" IS NOT NULL");
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<LandParcel>(e =>
        {
            e.ToTable("land_parcels");
            e.Property(x => x.Boundary).HasColumnType("jsonb");
            e.Property(x => x.Version).IsRowVersion();
            e.HasIndex(x => x.OpportunityId);
            e.HasIndex(x => new { x.PlanProjectId, x.PlanParcelId });
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.PlanProjectId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<OpportunityParcel>(e =>
        {
            e.ToTable("opportunity_parcels");
            e.HasIndex(x => x.ParcelId).IsUnique().HasFilter("\"To\" IS NULL");
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<LandParcel>().WithMany().HasForeignKey(x => x.ParcelId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<SurveyNumber>(e =>
        {
            e.ToTable("survey_numbers");
            e.HasIndex(x => x.ParcelId);
            e.Property<string>("TenantId");
            e.HasIndex("TenantId", nameof(SurveyNumber.Village), nameof(SurveyNumber.Number), nameof(SurveyNumber.Subdivision));
            e.HasOne<LandParcel>().WithMany().HasForeignKey(x => x.ParcelId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<LandOwner>(e => { e.ToTable("land_owners"); e.Property<string>("TenantId"); e.HasIndex("TenantId", nameof(LandOwner.Name)); });
        model.Entity<OwnerShare>(e =>
        {
            e.ToTable("owner_shares");
            e.HasIndex(x => new { x.ParcelId, x.SurveyNumberId, x.OwnerId }).IsUnique();
            e.HasOne<LandParcel>().WithMany().HasForeignKey(x => x.ParcelId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<SurveyNumber>().WithMany().HasForeignKey(x => x.SurveyNumberId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<LandOwner>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<LandLog>(e =>
        {
            e.ToTable("land_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => new { x.ParcelId, x.Seq });
            e.HasOne<LandParcel>().WithMany().HasForeignKey(x => x.ParcelId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<LandSetting>(e => { e.ToTable("land_settings"); e.Property<string>("TenantId"); e.HasKey("TenantId", nameof(LandSetting.Key)); e.Property(x => x.Data).HasColumnType("jsonb"); });
        model.Entity<OpportunityBroker>(e =>
        {
            e.ToTable("opportunity_brokers");
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<OpportunityLog>(e =>
        {
            e.ToTable("opportunity_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => new { x.OpportunityId, x.Seq });
            e.HasOne<LandOpportunity>().WithMany().HasForeignKey(x => x.OpportunityId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PricingPhoto>(e =>
        {
            e.ToTable("pricing_photos");
            e.HasIndex(x => new { x.RequestId, x.Sha256 }).IsUnique();
            e.HasOne<PricingRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PricingReport>(e =>
        {
            e.ToTable("pricing_reports");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => new { x.RequestId, x.Version }).IsUnique();
            e.Property(x => x.Data).HasColumnType("jsonb");
            e.HasOne<PricingRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<PricingImport>(e => { e.ToTable("pricing_imports"); e.Property(x => x.Summary).HasColumnType("jsonb"); });
        model.Entity<PricingLog>(e =>
        {
            e.ToTable("pricing_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => new { x.RequestId, x.Seq });
            e.HasOne<PricingRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<DataRoom>(e =>
        {
            e.ToTable("data_rooms");
            e.HasIndex(x => x.PropertyId);
            e.HasMany(x => x.Participants).WithOne().HasForeignKey(x => x.RoomId);
            e.HasMany(x => x.Documents).WithOne().HasForeignKey(x => x.RoomId);
            e.HasMany(x => x.Grants).WithOne().HasForeignKey(x => x.RoomId);
            e.HasMany(x => x.Requests).WithOne().HasForeignKey(x => x.RoomId);
            e.HasMany(x => x.Comments).WithOne().HasForeignKey(x => x.RoomId);
        });
        model.Entity<RoomParticipant>(e => { e.ToTable("room_participants"); e.HasKey(x => new { x.RoomId, x.Id }); });
        model.Entity<RoomDocument>(e => { e.ToTable("room_documents"); e.HasKey(x => new { x.RoomId, x.Id }); });
        model.Entity<RoomGrant>(e => { e.ToTable("room_grants"); e.HasKey(x => new { x.RoomId, x.ParticipantId, x.DocumentId }); });
        model.Entity<RoomRequest>(e => { e.ToTable("room_requests"); e.HasKey(x => new { x.RoomId, x.Id }); });
        model.Entity<RoomComment>(e => { e.ToTable("room_comments"); e.HasKey(x => x.Seq); });
        model.Entity<RoomLog>(e =>
        {
            e.ToTable("room_log");
            e.HasKey(x => x.Seq);
            e.HasIndex(x => x.RoomId);
            e.HasOne<DataRoom>().WithMany().HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.Restrict);
        });

        // Everything else belongs to an organization. A new table does so by itself; leaving one out has to be written here.
        Type[] shared = [typeof(Tenant), typeof(AppUser), typeof(SignInEvent), typeof(DemoRequest), typeof(ReferenceItem)];
        var scope = typeof(AppDb).GetMethod(nameof(Scope), System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!;
        foreach (var type in model.Model.GetEntityTypes().Select(t => t.ClrType).Where(t => t.Namespace == typeof(AppDb).Namespace && !shared.Contains(t)).ToList())
            scope.MakeGenericMethod(type).Invoke(this, [model]);
    }

    private void Scope<T>(ModelBuilder model) where T : class => model.Entity<T>(e =>
    {
        var owner = e.Property<string>("TenantId").IsRequired().HasValueGenerator<TenantValue>().ValueGeneratedOnAdd();
        // A row never moves to another organization.
        owner.Metadata.SetAfterSaveBehavior(Microsoft.EntityFrameworkCore.Metadata.PropertySaveBehavior.Throw);
        // Where it is part of the key, EF would take the value from the relation and not from TenantValue, so there is no relation.
        if (!owner.Metadata.IsPrimaryKey()) e.HasOne<Tenant>().WithMany().HasForeignKey("TenantId").OnDelete(DeleteBehavior.Restrict);
        e.HasQueryFilter(x => EF.Property<string>(x, "TenantId") == Tenant);
    });
}
