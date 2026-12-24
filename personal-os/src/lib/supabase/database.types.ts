
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "achievements": {
                  Row: {
                    "achieved_on": string | null,"created_at": string,"description": string | null,"id": string,"is_public": boolean,"kind": string,"owner_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "achieved_on"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"owner_id"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "achieved_on"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"owner_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"activities": {
                  Row: {
                    "created_at": string,"description": string | null,"end_date": string | null,"hours_per_week": number | null,"id": string,"is_public": boolean,"organization": string | null,"owner_id": string,"role": string | null,"start_date": string | null,"title": string,"updated_at": string,"weeks_per_year": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"end_date"?: string | null,"hours_per_week"?: number | null,"id"?: string,"is_public"?: boolean,"organization"?: string | null,"owner_id"?: string,"role"?: string | null,"start_date"?: string | null,"title": string,"updated_at"?: string,"weeks_per_year"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"end_date"?: string | null,"hours_per_week"?: number | null,"id"?: string,"is_public"?: boolean,"organization"?: string | null,"owner_id"?: string,"role"?: string | null,"start_date"?: string | null,"title"?: string,"updated_at"?: string,"weeks_per_year"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"application_requirements": {
                  Row: {
                    "application_id": string,"created_at": string,"done": boolean,"due_date": string | null,"id": string,"notes": string | null,"owner_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id": string,"created_at"?: string,"done"?: boolean,"due_date"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "application_id"?: string,"created_at"?: string,"done"?: boolean,"due_date"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "application_requirements_application_id_fkey"
      columns: ["owner_id","application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"applications": {
                  Row: {
                    "created_at": string,"deadline": string | null,"id": string,"notes": string | null,"owner_id": string,"portal_url": string | null,"round": string,"status": string,"submitted_on": string | null,"title": string,"university_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"deadline"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"portal_url"?: string | null,"round"?: string,"status"?: string,"submitted_on"?: string | null,"title": string,"university_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"deadline"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"portal_url"?: string | null,"round"?: string,"status"?: string,"submitted_on"?: string | null,"title"?: string,"university_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "applications_university_id_fkey"
      columns: ["owner_id","university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"assignments": {
                  Row: {
                    "created_at": string,"due_date": string | null,"grade": number | null,"id": string,"kind": string,"notes": string | null,"owner_id": string,"status": string,"subject_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"due_date"?: string | null,"grade"?: number | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"subject_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"due_date"?: string | null,"grade"?: number | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"subject_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assignments_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"business_opportunities": {
                  Row: {
                    "created_at": string,"deadline": string | null,"id": string,"kind": string,"notes": string | null,"owner_id": string,"potential": number | null,"source_url": string | null,"startup_id": string | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"deadline"?: string | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"potential"?: number | null,"source_url"?: string | null,"startup_id"?: string | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"deadline"?: string | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"potential"?: number | null,"source_url"?: string | null,"startup_id"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "business_opportunities_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"certifications": {
                  Row: {
                    "created_at": string,"expires_on": string | null,"id": string,"is_public": boolean,"issued_on": string | null,"issuer": string | null,"owner_id": string,"status": string,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"expires_on"?: string | null,"id"?: string,"is_public"?: boolean,"issued_on"?: string | null,"issuer"?: string | null,"owner_id"?: string,"status"?: string,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"expires_on"?: string | null,"id"?: string,"is_public"?: boolean,"issued_on"?: string | null,"issuer"?: string | null,"owner_id"?: string,"status"?: string,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"competitors": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"owner_id": string,"pricing": string | null,"startup_id": string,"strengths": string | null,"threat": string,"updated_at": string,"url": string | null,"weaknesses": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"owner_id"?: string,"pricing"?: string | null,"startup_id": string,"strengths"?: string | null,"threat"?: string,"updated_at"?: string,"url"?: string | null,"weaknesses"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"owner_id"?: string,"pricing"?: string | null,"startup_id"?: string,"strengths"?: string | null,"threat"?: string,"updated_at"?: string,"url"?: string | null,"weaknesses"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "competitors_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"contacts": {
                  Row: {
                    "created_at": string,"email": string | null,"follow_up_on": string | null,"id": string,"kind": string,"last_contacted_on": string | null,"name": string,"notes": string | null,"organization": string | null,"owner_id": string,"profile_url": string | null,"role": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"follow_up_on"?: string | null,"id"?: string,"kind"?: string,"last_contacted_on"?: string | null,"name": string,"notes"?: string | null,"organization"?: string | null,"owner_id"?: string,"profile_url"?: string | null,"role"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"follow_up_on"?: string | null,"id"?: string,"kind"?: string,"last_contacted_on"?: string | null,"name"?: string,"notes"?: string | null,"organization"?: string | null,"owner_id"?: string,"profile_url"?: string | null,"role"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"customer_profiles": {
                  Row: {
                    "created_at": string,"description": string | null,"goals": string | null,"id": string,"name": string,"owner_id": string,"pains": string | null,"startup_id": string,"updated_at": string,"where_to_find": string | null,"willingness_to_pay": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"goals"?: string | null,"id"?: string,"name": string,"owner_id"?: string,"pains"?: string | null,"startup_id": string,"updated_at"?: string,"where_to_find"?: string | null,"willingness_to_pay"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"goals"?: string | null,"id"?: string,"name"?: string,"owner_id"?: string,"pains"?: string | null,"startup_id"?: string,"updated_at"?: string,"where_to_find"?: string | null,"willingness_to_pay"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_profiles_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"essays": {
                  Row: {
                    "application_id": string | null,"content": string | null,"created_at": string,"due_date": string | null,"feedback": string | null,"id": string,"kind": string,"owner_id": string,"prompt": string | null,"status": string,"title": string,"updated_at": string,"word_limit": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id"?: string | null,"content"?: string | null,"created_at"?: string,"due_date"?: string | null,"feedback"?: string | null,"id"?: string,"kind"?: string,"owner_id"?: string,"prompt"?: string | null,"status"?: string,"title": string,"updated_at"?: string,"word_limit"?: number | null
                  }
                  Update: {
                    "application_id"?: string | null,"content"?: string | null,"created_at"?: string,"due_date"?: string | null,"feedback"?: string | null,"id"?: string,"kind"?: string,"owner_id"?: string,"prompt"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string,"word_limit"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "essays_application_id_fkey"
      columns: ["owner_id","application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"exams": {
                  Row: {
                    "created_at": string,"current_score": number | null,"exam_date": string | null,"id": string,"kind": string,"max_score": number | null,"name": string,"notes": string | null,"owner_id": string,"status": string,"target_score": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_score"?: number | null,"exam_date"?: string | null,"id"?: string,"kind"?: string,"max_score"?: number | null,"name": string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_score"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"current_score"?: number | null,"exam_date"?: string | null,"id"?: string,"kind"?: string,"max_score"?: number | null,"name"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_score"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"experiences": {
                  Row: {
                    "created_at": string,"description": string | null,"end_date": string | null,"id": string,"is_public": boolean,"kind": string,"location": string | null,"organization": string | null,"owner_id": string,"role": string,"start_date": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"end_date"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"location"?: string | null,"organization"?: string | null,"owner_id"?: string,"role": string,"start_date"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"end_date"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"location"?: string | null,"organization"?: string | null,"owner_id"?: string,"role"?: string,"start_date"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"experiments": {
                  Row: {
                    "created_at": string,"ended_on": string | null,"hypothesis": string | null,"id": string,"method": string | null,"owner_id": string,"result": string | null,"started_on": string | null,"startup_id": string,"status": string,"success_criteria": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ended_on"?: string | null,"hypothesis"?: string | null,"id"?: string,"method"?: string | null,"owner_id"?: string,"result"?: string | null,"started_on"?: string | null,"startup_id": string,"status"?: string,"success_criteria"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"ended_on"?: string | null,"hypothesis"?: string | null,"id"?: string,"method"?: string | null,"owner_id"?: string,"result"?: string | null,"started_on"?: string | null,"startup_id"?: string,"status"?: string,"success_criteria"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "experiments_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"goals": {
                  Row: {
                    "area": string,"created_at": string,"description": string | null,"horizon": string,"id": string,"metric_current": number | null,"metric_start": number,"metric_target": number | null,"metric_unit": string | null,"owner_id": string,"parent_id": string | null,"status": string,"target_date": string | null,"title": string,"updated_at": string,"why": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "area"?: string,"created_at"?: string,"description"?: string | null,"horizon"?: string,"id"?: string,"metric_current"?: number | null,"metric_start"?: number,"metric_target"?: number | null,"metric_unit"?: string | null,"owner_id"?: string,"parent_id"?: string | null,"status"?: string,"target_date"?: string | null,"title": string,"updated_at"?: string,"why"?: string | null
                  }
                  Update: {
                    "area"?: string,"created_at"?: string,"description"?: string | null,"horizon"?: string,"id"?: string,"metric_current"?: number | null,"metric_start"?: number,"metric_target"?: number | null,"metric_unit"?: string | null,"owner_id"?: string,"parent_id"?: string | null,"status"?: string,"target_date"?: string | null,"title"?: string,"updated_at"?: string,"why"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "goals_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "goals_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"habit_logs": {
                  Row: {
                    "created_at": string,"habit_id": string,"id": string,"logged_on": string,"owner_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"habit_id": string,"id"?: string,"logged_on": string,"owner_id"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"habit_id"?: string,"id"?: string,"logged_on"?: string,"owner_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habit_logs_habit_id_fkey"
      columns: ["owner_id","habit_id"]
isOneToOne: false
      referencedRelation: "habits"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"habits": {
                  Row: {
                    "created_at": string,"goal_id": string | null,"id": string,"notes": string | null,"owner_id": string,"status": string,"target_per_week": number,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"goal_id"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_per_week"?: number,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"goal_id"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_per_week"?: number,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habits_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "habits_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"itinerary_items": {
                  Row: {
                    "created_at": string,"day": string | null,"id": string,"location": string | null,"notes": string | null,"owner_id": string,"start_time": string | null,"title": string,"trip_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"owner_id"?: string,"start_time"?: string | null,"title": string,"trip_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"owner_id"?: string,"start_time"?: string | null,"title"?: string,"trip_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "itinerary_items_trip_id_fkey"
      columns: ["owner_id","trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"learning_resources": {
                  Row: {
                    "created_at": string,"id": string,"kind": string,"notes": string | null,"owner_id": string,"status": string,"subject_id": string | null,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"subject_id"?: string | null,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"subject_id"?: string | null,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "learning_resources_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"market_research": {
                  Row: {
                    "created_at": string,"findings": string | null,"id": string,"kind": string,"owner_id": string,"researched_on": string | null,"source_url": string | null,"startup_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"findings"?: string | null,"id"?: string,"kind"?: string,"owner_id"?: string,"researched_on"?: string | null,"source_url"?: string | null,"startup_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"findings"?: string | null,"id"?: string,"kind"?: string,"owner_id"?: string,"researched_on"?: string | null,"source_url"?: string | null,"startup_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "market_research_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"milestones": {
                  Row: {
                    "created_at": string,"done": boolean,"due_date": string | null,"goal_id": string | null,"id": string,"owner_id": string,"project_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done"?: boolean,"due_date"?: string | null,"goal_id"?: string | null,"id"?: string,"owner_id"?: string,"project_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"done"?: boolean,"due_date"?: string | null,"goal_id"?: string | null,"id"?: string,"owner_id"?: string,"project_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "milestones_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "milestones_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "milestones_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "milestones_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"notes": {
                  Row: {
                    "author": string | null,"content": string | null,"created_at": string,"excerpt": string | null,"id": string,"is_favorite": boolean,"kind": string,"owner_id": string,"project_id": string | null,"search_text": string | null,"source_url": string | null,"startup_id": string | null,"subject_id": string | null,"tags": (string)[],"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string | null,"content"?: string | null,"created_at"?: string,"excerpt"?: never,"id"?: string,"is_favorite"?: boolean,"kind"?: string,"owner_id"?: string,"project_id"?: string | null,"search_text"?: never,"source_url"?: string | null,"startup_id"?: string | null,"subject_id"?: string | null,"tags"?: (string)[],"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author"?: string | null,"content"?: string | null,"created_at"?: string,"excerpt"?: never,"id"?: string,"is_favorite"?: boolean,"kind"?: string,"owner_id"?: string,"project_id"?: string | null,"search_text"?: never,"source_url"?: string | null,"startup_id"?: string | null,"subject_id"?: string | null,"tags"?: (string)[],"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notes_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "notes_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "notes_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "notes_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"opportunities": {
                  Row: {
                    "contact_id": string | null,"created_at": string,"deadline": string | null,"id": string,"kind": string,"location": string | null,"notes": string | null,"organization": string | null,"owner_id": string,"status": string,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_id"?: string | null,"created_at"?: string,"deadline"?: string | null,"id"?: string,"kind"?: string,"location"?: string | null,"notes"?: string | null,"organization"?: string | null,"owner_id"?: string,"status"?: string,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "contact_id"?: string | null,"created_at"?: string,"deadline"?: string | null,"id"?: string,"kind"?: string,"location"?: string | null,"notes"?: string | null,"organization"?: string | null,"owner_id"?: string,"status"?: string,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "opportunities_contact_id_fkey"
      columns: ["owner_id","contact_id"]
isOneToOne: false
      referencedRelation: "contacts"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"practice_sessions": {
                  Row: {
                    "created_at": string,"exam_id": string,"focus": string | null,"id": string,"kind": string,"minutes": number | null,"notes": string | null,"owner_id": string,"practiced_on": string,"score": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"exam_id": string,"focus"?: string | null,"id"?: string,"kind"?: string,"minutes"?: number | null,"notes"?: string | null,"owner_id"?: string,"practiced_on": string,"score"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"exam_id"?: string,"focus"?: string | null,"id"?: string,"kind"?: string,"minutes"?: number | null,"notes"?: string | null,"owner_id"?: string,"practiced_on"?: string,"score"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "practice_sessions_exam_id_fkey"
      columns: ["owner_id","exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "bio": string | null,"contact_email": string | null,"created_at": string,"display_name": string,"github_url": string | null,"headline": string | null,"linkedin_url": string | null,"location": string | null,"owner_id": string,"public_enabled": boolean,"public_slug": string | null,"timezone": string | null,"updated_at": string,"website_url": string | null,"week_starts_on": number
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string | null,"contact_email"?: string | null,"created_at"?: string,"display_name"?: string,"github_url"?: string | null,"headline"?: string | null,"linkedin_url"?: string | null,"location"?: string | null,"owner_id"?: string,"public_enabled"?: boolean,"public_slug"?: string | null,"timezone"?: string | null,"updated_at"?: string,"website_url"?: string | null,"week_starts_on"?: number
                  }
                  Update: {
                    "bio"?: string | null,"contact_email"?: string | null,"created_at"?: string,"display_name"?: string,"github_url"?: string | null,"headline"?: string | null,"linkedin_url"?: string | null,"location"?: string | null,"owner_id"?: string,"public_enabled"?: boolean,"public_slug"?: string | null,"timezone"?: string | null,"updated_at"?: string,"website_url"?: string | null,"week_starts_on"?: number
                  }
                  Relationships: [
                    
                  ]
                },"project_resources": {
                  Row: {
                    "created_at": string,"id": string,"kind": string,"notes": string | null,"owner_id": string,"project_id": string,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"project_id": string,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"project_id"?: string,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_resources_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "project_resources_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "created_at": string,"end_date": string | null,"goal_id": string | null,"id": string,"is_public": boolean,"kind": string,"notes": string | null,"objectives": string | null,"owner_id": string,"start_date": string | null,"startup_id": string | null,"status": string,"summary": string | null,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"end_date"?: string | null,"goal_id"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"notes"?: string | null,"objectives"?: string | null,"owner_id"?: string,"start_date"?: string | null,"startup_id"?: string | null,"status"?: string,"summary"?: string | null,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"end_date"?: string | null,"goal_id"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"notes"?: string | null,"objectives"?: string | null,"owner_id"?: string,"start_date"?: string | null,"startup_id"?: string | null,"status"?: string,"summary"?: string | null,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "projects_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "projects_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "projects_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"recommendations": {
                  Row: {
                    "application_id": string | null,"created_at": string,"due_date": string | null,"email": string | null,"id": string,"notes": string | null,"owner_id": string,"recommender": string,"relationship": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id"?: string | null,"created_at"?: string,"due_date"?: string | null,"email"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"recommender": string,"relationship"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "application_id"?: string | null,"created_at"?: string,"due_date"?: string | null,"email"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"recommender"?: string,"relationship"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recommendations_application_id_fkey"
      columns: ["owner_id","application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"reservations": {
                  Row: {
                    "confirmation_code": string | null,"created_at": string,"ends_on": string | null,"id": string,"kind": string,"notes": string | null,"owner_id": string,"starts_on": string | null,"status": string,"title": string,"trip_id": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "confirmation_code"?: string | null,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"starts_on"?: string | null,"status"?: string,"title": string,"trip_id": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "confirmation_code"?: string | null,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"kind"?: string,"notes"?: string | null,"owner_id"?: string,"starts_on"?: string | null,"status"?: string,"title"?: string,"trip_id"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservations_trip_id_fkey"
      columns: ["owner_id","trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"reviews": {
                  Row: {
                    "challenges": string | null,"created_at": string,"id": string,"kind": string,"lessons": string | null,"next_focus": string | null,"owner_id": string,"period_start": string,"satisfaction": number | null,"title": string,"updated_at": string,"wins": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "challenges"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"lessons"?: string | null,"next_focus"?: string | null,"owner_id"?: string,"period_start": string,"satisfaction"?: number | null,"title": string,"updated_at"?: string,"wins"?: string | null
                  }
                  Update: {
                    "challenges"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"lessons"?: string | null,"next_focus"?: string | null,"owner_id"?: string,"period_start"?: string,"satisfaction"?: number | null,"title"?: string,"updated_at"?: string,"wins"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"roadmap_items": {
                  Row: {
                    "created_at": string,"id": string,"notes": string | null,"owner_id": string,"stage": string,"startup_id": string,"status": string,"target_date": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"notes"?: string | null,"owner_id"?: string,"stage"?: string,"startup_id": string,"status"?: string,"target_date"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"notes"?: string | null,"owner_id"?: string,"stage"?: string,"startup_id"?: string,"status"?: string,"target_date"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "roadmap_items_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"scholarships": {
                  Row: {
                    "amount": number | null,"created_at": string,"currency": string,"deadline": string | null,"eligibility": string | null,"id": string,"name": string,"notes": string | null,"owner_id": string,"provider": string | null,"status": string,"university_id": string | null,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"created_at"?: string,"currency"?: string,"deadline"?: string | null,"eligibility"?: string | null,"id"?: string,"name": string,"notes"?: string | null,"owner_id"?: string,"provider"?: string | null,"status"?: string,"university_id"?: string | null,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "amount"?: number | null,"created_at"?: string,"currency"?: string,"deadline"?: string | null,"eligibility"?: string | null,"id"?: string,"name"?: string,"notes"?: string | null,"owner_id"?: string,"provider"?: string | null,"status"?: string,"university_id"?: string | null,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "scholarships_university_id_fkey"
      columns: ["owner_id","university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"skills": {
                  Row: {
                    "created_at": string,"evidence": string | null,"id": string,"is_public": boolean,"kind": string,"level": string,"name": string,"owner_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"evidence"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"level"?: string,"name": string,"owner_id"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"evidence"?: string | null,"id"?: string,"is_public"?: boolean,"kind"?: string,"level"?: string,"name"?: string,"owner_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"startups": {
                  Row: {
                    "channels": string | null,"cost_structure": string | null,"created_at": string,"currency": string,"customer_segments": string | null,"id": string,"key_metrics": string | null,"name": string,"notes": string | null,"one_liner": string | null,"owner_id": string,"potential": number | null,"problem": string | null,"revenue_streams": string | null,"solution": string | null,"stage": string,"unfair_advantage": string | null,"updated_at": string,"value_proposition": string | null,"website_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "channels"?: string | null,"cost_structure"?: string | null,"created_at"?: string,"currency"?: string,"customer_segments"?: string | null,"id"?: string,"key_metrics"?: string | null,"name": string,"notes"?: string | null,"one_liner"?: string | null,"owner_id"?: string,"potential"?: number | null,"problem"?: string | null,"revenue_streams"?: string | null,"solution"?: string | null,"stage"?: string,"unfair_advantage"?: string | null,"updated_at"?: string,"value_proposition"?: string | null,"website_url"?: string | null
                  }
                  Update: {
                    "channels"?: string | null,"cost_structure"?: string | null,"created_at"?: string,"currency"?: string,"customer_segments"?: string | null,"id"?: string,"key_metrics"?: string | null,"name"?: string,"notes"?: string | null,"one_liner"?: string | null,"owner_id"?: string,"potential"?: number | null,"problem"?: string | null,"revenue_streams"?: string | null,"solution"?: string | null,"stage"?: string,"unfair_advantage"?: string | null,"updated_at"?: string,"value_proposition"?: string | null,"website_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"study_sessions": {
                  Row: {
                    "created_at": string,"id": string,"minutes": number,"notes": string | null,"owner_id": string,"studied_on": string,"subject_id": string | null,"topic": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"minutes": number,"notes"?: string | null,"owner_id"?: string,"studied_on": string,"subject_id"?: string | null,"topic": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"minutes"?: number,"notes"?: string | null,"owner_id"?: string,"studied_on"?: string,"subject_id"?: string | null,"topic"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "study_sessions_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"subjects": {
                  Row: {
                    "created_at": string,"credits": number | null,"current_grade": number | null,"id": string,"max_grade": number | null,"name": string,"notes": string | null,"owner_id": string,"status": string,"target_grade": number | null,"teacher": string | null,"term": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"credits"?: number | null,"current_grade"?: number | null,"id"?: string,"max_grade"?: number | null,"name": string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_grade"?: number | null,"teacher"?: string | null,"term"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"credits"?: number | null,"current_grade"?: number | null,"id"?: string,"max_grade"?: number | null,"name"?: string,"notes"?: string | null,"owner_id"?: string,"status"?: string,"target_grade"?: number | null,"teacher"?: string | null,"term"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tasks": {
                  Row: {
                    "application_id": string | null,"category": string,"completed_at": string | null,"created_at": string,"due_date": string | null,"focus_on": string | null,"goal_id": string | null,"id": string,"notes": string | null,"owner_id": string,"parent_id": string | null,"previous_id": string | null,"priority": string,"project_id": string | null,"recurrence": string | null,"recurrence_anchor": string | null,"startup_id": string | null,"status": string,"subject_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id"?: string | null,"category"?: string,"completed_at"?: string | null,"created_at"?: string,"due_date"?: string | null,"focus_on"?: string | null,"goal_id"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"parent_id"?: string | null,"previous_id"?: string | null,"priority"?: string,"project_id"?: string | null,"recurrence"?: string | null,"recurrence_anchor"?: string | null,"startup_id"?: string | null,"status"?: string,"subject_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "application_id"?: string | null,"category"?: string,"completed_at"?: string | null,"created_at"?: string,"due_date"?: string | null,"focus_on"?: string | null,"goal_id"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"parent_id"?: string | null,"previous_id"?: string | null,"priority"?: string,"project_id"?: string | null,"recurrence"?: string | null,"recurrence_anchor"?: string | null,"startup_id"?: string | null,"status"?: string,"subject_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_application_id_fkey"
      columns: ["owner_id","application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "subtasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_previous_id_fkey"
      columns: ["owner_id","previous_id"]
isOneToOne: false
      referencedRelation: "subtasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_previous_id_fkey"
      columns: ["owner_id","previous_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"transactions": {
                  Row: {
                    "amount": number,"category": string | null,"created_at": string,"id": string,"kind": string,"notes": string | null,"occurred_on": string,"owner_id": string,"startup_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category"?: string | null,"created_at"?: string,"id"?: string,"kind": string,"notes"?: string | null,"occurred_on": string,"owner_id"?: string,"startup_id": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "amount"?: number,"category"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"notes"?: string | null,"occurred_on"?: string,"owner_id"?: string,"startup_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"trip_documents": {
                  Row: {
                    "created_at": string,"done": boolean,"expires_on": string | null,"id": string,"notes": string | null,"owner_id": string,"title": string,"trip_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done"?: boolean,"expires_on"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"title": string,"trip_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"done"?: boolean,"expires_on"?: string | null,"id"?: string,"notes"?: string | null,"owner_id"?: string,"title"?: string,"trip_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trip_documents_trip_id_fkey"
      columns: ["owner_id","trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"trip_expenses": {
                  Row: {
                    "amount": number,"created_at": string,"id": string,"kind": string,"owner_id": string,"spent_on": string | null,"title": string,"trip_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"id"?: string,"kind"?: string,"owner_id"?: string,"spent_on"?: string | null,"title": string,"trip_id": string,"updated_at"?: string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"id"?: string,"kind"?: string,"owner_id"?: string,"spent_on"?: string | null,"title"?: string,"trip_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trip_expenses_trip_id_fkey"
      columns: ["owner_id","trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                },"trips": {
                  Row: {
                    "budget": number | null,"country": string | null,"created_at": string,"currency": string,"destination": string | null,"end_date": string | null,"experience": string | null,"id": string,"latitude": number | null,"longitude": number | null,"owner_id": string,"plan": string | null,"rating": number | null,"start_date": string | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "budget"?: number | null,"country"?: string | null,"created_at"?: string,"currency"?: string,"destination"?: string | null,"end_date"?: string | null,"experience"?: string | null,"id"?: string,"latitude"?: number | null,"longitude"?: number | null,"owner_id"?: string,"plan"?: string | null,"rating"?: number | null,"start_date"?: string | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "budget"?: number | null,"country"?: string | null,"created_at"?: string,"currency"?: string,"destination"?: string | null,"end_date"?: string | null,"experience"?: string | null,"id"?: string,"latitude"?: number | null,"longitude"?: number | null,"owner_id"?: string,"plan"?: string | null,"rating"?: number | null,"start_date"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"universities": {
                  Row: {
                    "acceptance_rate": number | null,"admission_requirements": string | null,"annual_cost": number | null,"city": string | null,"country": string | null,"created_at": string,"currency": string,"fit": string,"id": string,"name": string,"notes": string | null,"owner_id": string,"program": string | null,"status": string,"updated_at": string,"website_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acceptance_rate"?: number | null,"admission_requirements"?: string | null,"annual_cost"?: number | null,"city"?: string | null,"country"?: string | null,"created_at"?: string,"currency"?: string,"fit"?: string,"id"?: string,"name": string,"notes"?: string | null,"owner_id"?: string,"program"?: string | null,"status"?: string,"updated_at"?: string,"website_url"?: string | null
                  }
                  Update: {
                    "acceptance_rate"?: number | null,"admission_requirements"?: string | null,"annual_cost"?: number | null,"city"?: string | null,"country"?: string | null,"created_at"?: string,"currency"?: string,"fit"?: string,"id"?: string,"name"?: string,"notes"?: string | null,"owner_id"?: string,"program"?: string | null,"status"?: string,"updated_at"?: string,"website_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "goal_stats": {
                  Row: {
                    "goal_id": string,"milestones_done": number | null,"milestones_total": number | null,"owner_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "goal_id"?: string | null,"milestones_done"?: never,"milestones_total"?: never,"owner_id"?: string | null
                         }
                        Update: {
                           "goal_id"?: string | null,"milestones_done"?: never,"milestones_total"?: never,"owner_id"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"project_stats": {
                  Row: {
                    "milestones_done": number | null,"milestones_total": number | null,"owner_id": string,"project_id": string,"tasks_done": number | null,"tasks_total": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "milestones_done"?: never,"milestones_total"?: never,"owner_id"?: string | null,"project_id"?: string | null,"tasks_done"?: never,"tasks_total"?: never
                         }
                        Update: {
                           "milestones_done"?: never,"milestones_total"?: never,"owner_id"?: string | null,"project_id"?: string | null,"tasks_done"?: never,"tasks_total"?: never
                         }
                        Relationships: [
                    
                  ]
                },"subtasks": {
                  Row: {
                    "application_id": string | null,"category": string,"completed_at": string | null,"created_at": string,"due_date": string | null,"focus_on": string | null,"goal_id": string | null,"id": string,"notes": string | null,"owner_id": string,"parent_application_id": string | null,"parent_goal_id": string | null,"parent_id": string | null,"parent_project_id": string | null,"parent_startup_id": string | null,"parent_status": string,"parent_subject_id": string | null,"previous_id": string | null,"priority": string,"project_id": string | null,"recurrence": string | null,"recurrence_anchor": string | null,"startup_id": string | null,"status": string,"subject_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "tasks_application_id_fkey"
      columns: ["owner_id","application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_application_id_fkey"
      columns: ["owner_id","parent_application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","parent_goal_id"]
isOneToOne: false
      referencedRelation: "goal_stats"
      referencedColumns: ["owner_id","goal_id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["owner_id","parent_goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "subtasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_parent_id_fkey"
      columns: ["owner_id","parent_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_previous_id_fkey"
      columns: ["owner_id","previous_id"]
isOneToOne: false
      referencedRelation: "subtasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_previous_id_fkey"
      columns: ["owner_id","previous_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","parent_project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "project_stats"
      referencedColumns: ["owner_id","project_id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","parent_project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["owner_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_startup_id_fkey"
      columns: ["owner_id","parent_startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_startup_id_fkey"
      columns: ["owner_id","startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_subject_id_fkey"
      columns: ["owner_id","parent_subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    },{
      foreignKeyName: "tasks_subject_id_fkey"
      columns: ["owner_id","subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["owner_id","id"]
    }
                  ]
                }
          }
          Functions: {
            "export_backup":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"get_public_portfolio":
{ Args: { "slug": string }; Returns: Json
                           },
"restore_backup":
{ Args: { "backup": Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
