
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "bookings": {
                  Row: {
                    "booked_at": string,"cancellation_reason": string | null,"cancelled_at": string | null,"cancelled_by": string | null,"created_at": string,"id": string,"session_id": string,"source": string,"status": Database["public"]['Enums']["booking_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "booked_at"?: string,"cancellation_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"created_at"?: string,"id"?: string,"session_id": string,"source"?: string,"status"?: Database["public"]['Enums']["booking_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "booked_at"?: string,"cancellation_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"created_at"?: string,"id"?: string,"session_id"?: string,"source"?: string,"status"?: Database["public"]['Enums']["booking_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bookings_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "class_sessions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bookings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"class_schedules": {
                  Row: {
                    "capacity": number,"class_id": string,"created_at": string,"duration_minutes": number,"effective_from": string,"effective_until": string | null,"id": string,"is_active": boolean,"start_time": string,"updated_at": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity": number,"class_id": string,"created_at"?: string,"duration_minutes"?: number,"effective_from"?: string,"effective_until"?: string | null,"id"?: string,"is_active"?: boolean,"start_time": string,"updated_at"?: string,"weekday": number
                  }
                  Update: {
                    "capacity"?: number,"class_id"?: string,"created_at"?: string,"duration_minutes"?: number,"effective_from"?: string,"effective_until"?: string | null,"id"?: string,"is_active"?: boolean,"start_time"?: string,"updated_at"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "class_schedules_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"class_sessions": {
                  Row: {
                    "booked_count": number,"cancellation_reason": string | null,"cancelled_at": string | null,"capacity": number,"class_id": string,"created_at": string,"ends_at": string,"id": string,"is_one_off": boolean,"notes": string | null,"schedule_id": string | null,"session_date": string,"starts_at": string,"status": Database["public"]['Enums']["session_status"],"title": string | null,"updated_at": string,"waitlist_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "booked_count"?: number,"cancellation_reason"?: string | null,"cancelled_at"?: string | null,"capacity": number,"class_id": string,"created_at"?: string,"ends_at": string,"id"?: string,"is_one_off"?: boolean,"notes"?: string | null,"schedule_id"?: string | null,"session_date": string,"starts_at": string,"status"?: Database["public"]['Enums']["session_status"],"title"?: string | null,"updated_at"?: string,"waitlist_count"?: number
                  }
                  Update: {
                    "booked_count"?: number,"cancellation_reason"?: string | null,"cancelled_at"?: string | null,"capacity"?: number,"class_id"?: string,"created_at"?: string,"ends_at"?: string,"id"?: string,"is_one_off"?: boolean,"notes"?: string | null,"schedule_id"?: string | null,"session_date"?: string,"starts_at"?: string,"status"?: Database["public"]['Enums']["session_status"],"title"?: string | null,"updated_at"?: string,"waitlist_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "class_sessions_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "class_sessions_schedule_id_fkey"
      columns: ["schedule_id"]
isOneToOne: false
      referencedRelation: "class_schedules"
      referencedColumns: ["id"]
    }
                  ]
                },"classes": {
                  Row: {
                    "created_at": string,"default_duration_minutes": number,"description": string | null,"id": string,"is_active": boolean,"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"default_duration_minutes"?: number,"description"?: string | null,"id"?: string,"is_active"?: boolean,"name": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"default_duration_minutes"?: number,"description"?: string | null,"id"?: string,"is_active"?: boolean,"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"gym_settings": {
                  Row: {
                    "about": string | null,"address_line1": string | null,"address_line2": string | null,"booking_window_days": number,"cancellation_cutoff_minutes": number,"city": string | null,"contact_email": string | null,"google_maps_url": string | null,"gym_name": string,"id": number,"instagram_handle": string,"instagram_url": string,"phone": string | null,"postcode": string | null,"sessions_generated_through": string | null,"tagline": string | null,"updated_at": string,"waitlist_auto_promote_cutoff_minutes": number,"whatsapp_number": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "about"?: string | null,"address_line1"?: string | null,"address_line2"?: string | null,"booking_window_days"?: number,"cancellation_cutoff_minutes"?: number,"city"?: string | null,"contact_email"?: string | null,"google_maps_url"?: string | null,"gym_name"?: string,"id"?: number,"instagram_handle"?: string,"instagram_url"?: string,"phone"?: string | null,"postcode"?: string | null,"sessions_generated_through"?: string | null,"tagline"?: string | null,"updated_at"?: string,"waitlist_auto_promote_cutoff_minutes"?: number,"whatsapp_number"?: string | null
                  }
                  Update: {
                    "about"?: string | null,"address_line1"?: string | null,"address_line2"?: string | null,"booking_window_days"?: number,"cancellation_cutoff_minutes"?: number,"city"?: string | null,"contact_email"?: string | null,"google_maps_url"?: string | null,"gym_name"?: string,"id"?: number,"instagram_handle"?: string,"instagram_url"?: string,"phone"?: string | null,"postcode"?: string | null,"sessions_generated_through"?: string | null,"tagline"?: string | null,"updated_at"?: string,"waitlist_auto_promote_cutoff_minutes"?: number,"whatsapp_number"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"membership_plans": {
                  Row: {
                    "access_all_classes": boolean,"allowed_weekdays": (number)[],"billing_interval": string,"created_at": string,"currency": string,"description": string | null,"features": (string)[],"id": string,"is_active": boolean,"is_featured": boolean,"name": string,"price_pence": number,"pt_sessions_per_month": number,"slug": string,"sort_order": number,"stripe_price_id": string | null,"stripe_product_id": string | null,"tagline": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "access_all_classes"?: boolean,"allowed_weekdays"?: (number)[],"billing_interval"?: string,"created_at"?: string,"currency"?: string,"description"?: string | null,"features"?: (string)[],"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"name": string,"price_pence": number,"pt_sessions_per_month"?: number,"slug": string,"sort_order"?: number,"stripe_price_id"?: string | null,"stripe_product_id"?: string | null,"tagline"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "access_all_classes"?: boolean,"allowed_weekdays"?: (number)[],"billing_interval"?: string,"created_at"?: string,"currency"?: string,"description"?: string | null,"features"?: (string)[],"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"name"?: string,"price_pence"?: number,"pt_sessions_per_month"?: number,"slug"?: string,"sort_order"?: number,"stripe_price_id"?: string | null,"stripe_product_id"?: string | null,"tagline"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"notifications": {
                  Row: {
                    "attempts": number,"channel": Database["public"]['Enums']["notification_channel"],"created_at": string,"dedupe_key": string | null,"id": string,"last_error": string | null,"payload": NonNullable<Json>,"read_at": string | null,"scheduled_for": string,"sent_at": string | null,"status": Database["public"]['Enums']["notification_status"],"type": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"channel"?: Database["public"]['Enums']["notification_channel"],"created_at"?: string,"dedupe_key"?: string | null,"id"?: string,"last_error"?: string | null,"payload"?: NonNullable<Json>,"read_at"?: string | null,"scheduled_for"?: string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["notification_status"],"type": string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "attempts"?: number,"channel"?: Database["public"]['Enums']["notification_channel"],"created_at"?: string,"dedupe_key"?: string | null,"id"?: string,"last_error"?: string | null,"payload"?: NonNullable<Json>,"read_at"?: string | null,"scheduled_for"?: string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["notification_status"],"type"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount_pence": number,"billing_reason": string | null,"created_at": string,"currency": string,"description": string | null,"failure_message": string | null,"hosted_invoice_url": string | null,"id": string,"invoice_pdf_url": string | null,"paid_at": string | null,"period_end": string | null,"period_start": string | null,"status": Database["public"]['Enums']["payment_status"],"stripe_invoice_id": string | null,"stripe_payment_intent_id": string | null,"subscription_id": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_pence"?: number,"billing_reason"?: string | null,"created_at"?: string,"currency"?: string,"description"?: string | null,"failure_message"?: string | null,"hosted_invoice_url"?: string | null,"id"?: string,"invoice_pdf_url"?: string | null,"paid_at"?: string | null,"period_end"?: string | null,"period_start"?: string | null,"status"?: Database["public"]['Enums']["payment_status"],"stripe_invoice_id"?: string | null,"stripe_payment_intent_id"?: string | null,"subscription_id"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "amount_pence"?: number,"billing_reason"?: string | null,"created_at"?: string,"currency"?: string,"description"?: string | null,"failure_message"?: string | null,"hosted_invoice_url"?: string | null,"id"?: string,"invoice_pdf_url"?: string | null,"paid_at"?: string | null,"period_end"?: string | null,"period_start"?: string | null,"status"?: Database["public"]['Enums']["payment_status"],"stripe_invoice_id"?: string | null,"stripe_payment_intent_id"?: string | null,"subscription_id"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"plan_prices": {
                  Row: {
                    "amount_pence": number,"created_at": string,"currency": string,"id": string,"is_current": boolean,"plan_id": string,"stripe_price_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_pence": number,"created_at"?: string,"currency"?: string,"id"?: string,"is_current"?: boolean,"plan_id": string,"stripe_price_id": string
                  }
                  Update: {
                    "amount_pence"?: number,"created_at"?: string,"currency"?: string,"id"?: string,"is_current"?: boolean,"plan_id"?: string,"stripe_price_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plan_prices_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "membership_plans"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "admin_notes": string | null,"created_at": string,"email": string,"emergency_contact_name": string | null,"emergency_contact_phone": string | null,"full_name": string,"id": string,"notify_email": boolean,"notify_sms": boolean,"phone": string | null,"role": Database["public"]['Enums']["user_role"],"status": Database["public"]['Enums']["account_status"],"stripe_customer_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_notes"?: string | null,"created_at"?: string,"email": string,"emergency_contact_name"?: string | null,"emergency_contact_phone"?: string | null,"full_name"?: string,"id": string,"notify_email"?: boolean,"notify_sms"?: boolean,"phone"?: string | null,"role"?: Database["public"]['Enums']["user_role"],"status"?: Database["public"]['Enums']["account_status"],"stripe_customer_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "admin_notes"?: string | null,"created_at"?: string,"email"?: string,"emergency_contact_name"?: string | null,"emergency_contact_phone"?: string | null,"full_name"?: string,"id"?: string,"notify_email"?: boolean,"notify_sms"?: boolean,"phone"?: string | null,"role"?: Database["public"]['Enums']["user_role"],"status"?: Database["public"]['Enums']["account_status"],"stripe_customer_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"stripe_events": {
                  Row: {
                    "id": string,"processed_at": string | null,"received_at": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"processed_at"?: string | null,"received_at"?: string,"type": string
                  }
                  Update: {
                    "id"?: string,"processed_at"?: string | null,"received_at"?: string,"type"?: string
                  }
                  Relationships: [
                    
                  ]
                },"subscriptions": {
                  Row: {
                    "cancel_at_period_end": boolean,"canceled_at": string | null,"created_at": string,"current_period_end": string | null,"current_period_start": string | null,"ended_at": string | null,"id": string,"plan_id": string,"price_pence": number | null,"provider": string,"started_at": string,"status": Database["public"]['Enums']["subscription_status"],"stripe_price_id": string | null,"stripe_subscription_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancel_at_period_end"?: boolean,"canceled_at"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"ended_at"?: string | null,"id"?: string,"plan_id": string,"price_pence"?: number | null,"provider"?: string,"started_at"?: string,"status": Database["public"]['Enums']["subscription_status"],"stripe_price_id"?: string | null,"stripe_subscription_id"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "cancel_at_period_end"?: boolean,"canceled_at"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"ended_at"?: string | null,"id"?: string,"plan_id"?: string,"price_pence"?: number | null,"provider"?: string,"started_at"?: string,"status"?: Database["public"]['Enums']["subscription_status"],"stripe_price_id"?: string | null,"stripe_subscription_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "membership_plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"waitlist_entries": {
                  Row: {
                    "cancelled_at": string | null,"created_at": string,"id": string,"notified_at": string | null,"promoted_at": string | null,"session_id": string,"status": Database["public"]['Enums']["waitlist_status"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancelled_at"?: string | null,"created_at"?: string,"id"?: string,"notified_at"?: string | null,"promoted_at"?: string | null,"session_id": string,"status"?: Database["public"]['Enums']["waitlist_status"],"user_id": string
                  }
                  Update: {
                    "cancelled_at"?: string | null,"created_at"?: string,"id"?: string,"notified_at"?: string | null,"promoted_at"?: string | null,"session_id"?: string,"status"?: Database["public"]['Enums']["waitlist_status"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "waitlist_entries_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "class_sessions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "waitlist_entries_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "active_subscription":
{ Args: { "p_user": string }; Returns: {
              "access_all_classes": boolean,"allowed_weekdays": (number)[],"plan_id": string,"plan_name": string,"subscription_id": string
            }[]
                           },
"admin_add_booking":
{ Args: { "p_override"?: boolean,"p_session_id": string,"p_user_id": string }; Returns: {
              "booked_at": string,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"cancelled_by": string | null,
"created_at": string,
"id": string,
"session_id": string,
"source": string,
"status": Database["public"]['Enums']["booking_status"],
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "bookings"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_cancel_session":
{ Args: { "p_notify"?: boolean,"p_reason"?: string,"p_session_id": string }; Returns: undefined
                           },
"admin_create_schedule":
{ Args: { "p_capacity": number,"p_class_id": string,"p_duration_minutes": number,"p_effective_from"?: string,"p_effective_until"?: string,"p_start_time": string,"p_weekday": number }; Returns: {
              "capacity": number,
"class_id": string,
"created_at": string,
"duration_minutes": number,
"effective_from": string,
"effective_until": string | null,
"id": string,
"is_active": boolean,
"start_time": string,
"updated_at": string,
"weekday": number
            }
                          SetofOptions: {
        from: "*"
        to: "class_schedules"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_create_session":
{ Args: { "p_capacity": number,"p_class_id": string,"p_duration_minutes": number,"p_notes"?: string,"p_starts_at": string,"p_title"?: string }; Returns: {
              "booked_count": number,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"capacity": number,
"class_id": string,
"created_at": string,
"ends_at": string,
"id": string,
"is_one_off": boolean,
"notes": string | null,
"schedule_id": string | null,
"session_date": string,
"starts_at": string,
"status": Database["public"]['Enums']["session_status"],
"title": string | null,
"updated_at": string,
"waitlist_count": number
            }
                          SetofOptions: {
        from: "*"
        to: "class_sessions"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_delete_schedule":
{ Args: { "p_notify"?: boolean,"p_schedule_id": string }; Returns: Json
                           },
"admin_end_manual_membership":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"admin_overview_stats":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"admin_promote_waitlist_entry":
{ Args: { "p_entry_id": string,"p_override"?: boolean }; Returns: {
              "booked_at": string,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"cancelled_by": string | null,
"created_at": string,
"id": string,
"session_id": string,
"source": string,
"status": Database["public"]['Enums']["booking_status"],
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "bookings"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_reinstate_session":
{ Args: { "p_session_id": string }; Returns: undefined
                           },
"admin_remove_booking":
{ Args: { "p_booking_id": string,"p_notify"?: boolean,"p_reason"?: string }; Returns: undefined
                           },
"admin_remove_waitlist_entry":
{ Args: { "p_entry_id": string }; Returns: undefined
                           },
"admin_set_attendance":
{ Args: { "p_booking_id": string,"p_status": Database["public"]['Enums']["booking_status"] }; Returns: undefined
                           },
"admin_set_manual_membership":
{ Args: { "p_plan_id": string,"p_user_id": string }; Returns: {
              "cancel_at_period_end": boolean,
"canceled_at": string | null,
"created_at": string,
"current_period_end": string | null,
"current_period_start": string | null,
"ended_at": string | null,
"id": string,
"plan_id": string,
"price_pence": number | null,
"provider": string,
"started_at": string,
"status": Database["public"]['Enums']["subscription_status"],
"stripe_price_id": string | null,
"stripe_subscription_id": string | null,
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "subscriptions"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_set_schedule_active":
{ Args: { "p_active": boolean,"p_notify"?: boolean,"p_schedule_id": string }; Returns: Json
                           },
"admin_update_member":
{ Args: { "p_admin_notes"?: string,"p_emergency_contact_name"?: string,"p_emergency_contact_phone"?: string,"p_full_name": string,"p_phone": string,"p_status": Database["public"]['Enums']["account_status"],"p_user_id": string }; Returns: undefined
                           },
"admin_update_schedule":
{ Args: { "p_capacity": number,"p_duration_minutes": number,"p_effective_from"?: string,"p_effective_until"?: string,"p_notify"?: boolean,"p_schedule_id": string,"p_start_time": string,"p_weekday": number }; Returns: Json
                           },
"admin_update_session":
{ Args: { "p_capacity": number,"p_duration_minutes": number,"p_notes"?: string,"p_notify"?: boolean,"p_session_id": string,"p_starts_at": string,"p_title"?: string }; Returns: {
              "booked_count": number,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"capacity": number,
"class_id": string,
"created_at": string,
"ends_at": string,
"id": string,
"is_one_off": boolean,
"notes": string | null,
"schedule_id": string | null,
"session_date": string,
"starts_at": string,
"status": Database["public"]['Enums']["session_status"],
"title": string | null,
"updated_at": string,
"waitlist_count": number
            }
                          SetofOptions: {
        from: "*"
        to: "class_sessions"
        isOneToOne: true
        isSetofReturn: false
      } },
"assert_admin":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"book_session":
{ Args: { "p_session_id": string }; Returns: {
              "booked_at": string,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"cancelled_by": string | null,
"created_at": string,
"id": string,
"session_id": string,
"source": string,
"status": Database["public"]['Enums']["booking_status"],
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "bookings"
        isOneToOne: true
        isSetofReturn: false
      } },
"booking_ineligibility_reason":
{ Args: { "p_session_id": string,"p_user": string }; Returns: string
                           },
"cancel_booking":
{ Args: { "p_booking_id": string }; Returns: {
              "booked_at": string,
"cancellation_reason": string | null,
"cancelled_at": string | null,
"cancelled_by": string | null,
"created_at": string,
"id": string,
"session_id": string,
"source": string,
"status": Database["public"]['Enums']["booking_status"],
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "bookings"
        isOneToOne: true
        isSetofReturn: false
      } },
"cancel_session_internal":
{ Args: { "p_reason": string,"p_session_id": string }; Returns: undefined
                           },
"claim_notifications":
{ Args: { "p_channel"?: string,"p_limit"?: number }; Returns: {
              "attempts": number,
"channel": Database["public"]['Enums']["notification_channel"],
"created_at": string,
"dedupe_key": string | null,
"id": string,
"last_error": string | null,
"payload": NonNullable<Json>,
"read_at": string | null,
"scheduled_for": string,
"sent_at": string | null,
"status": Database["public"]['Enums']["notification_status"],
"type": string,
"updated_at": string,
"user_id": string | null
            }[]
                          SetofOptions: {
        from: "*"
        to: "notifications"
        isOneToOne: false
        isSetofReturn: true
      } },
"enqueue_notification":
{ Args: { "p_dedupe_key"?: string,"p_payload"?: Json,"p_type": string,"p_user": string }; Returns: undefined
                           },
"ensure_upcoming_sessions":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"generate_sessions":
{ Args: { "p_days"?: number }; Returns: number
                           },
"gym_setting_int":
{ Args: { "p_default": number,"p_key": string }; Returns: number
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"join_waitlist":
{ Args: { "p_session_id": string }; Returns: Json
                           },
"leave_waitlist":
{ Args: { "p_session_id": string }; Returns: undefined
                           },
"my_waitlist_positions":
{ Args: Record<PropertyKey, never>; Returns: {
              "entry_id": string,"session_id": string,"waitlist_position": number
            }[]
                           },
"process_waitlist":
{ Args: { "p_session_id": string }; Returns: number
                           },
"refresh_session_counts":
{ Args: { "p_session_id": string }; Returns: undefined
                           },
"retire_schedule_sessions":
{ Args: { "p_from": string,"p_reason": string,"p_schedule_id": string }; Returns: Json
                           },
"session_payload":
{ Args: { "p_session_id": string }; Returns: Json
                           }
          }
          Enums: {
            "account_status": "active"|"suspended","booking_status": "confirmed"|"cancelled"|"attended"|"no_show","notification_channel": "email"|"sms","notification_status": "pending"|"processing"|"sent"|"failed"|"skipped","payment_status": "pending"|"paid"|"failed"|"refunded"|"void","session_status": "scheduled"|"cancelled","subscription_status": "incomplete"|"incomplete_expired"|"trialing"|"active"|"past_due"|"canceled"|"unpaid"|"paused","user_role": "member"|"admin","waitlist_status": "waiting"|"promoted"|"cancelled"|"expired"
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
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "account_status": ["active", "suspended"],"booking_status": ["confirmed", "cancelled", "attended", "no_show"],"notification_channel": ["email", "sms"],"notification_status": ["pending", "processing", "sent", "failed", "skipped"],"payment_status": ["pending", "paid", "failed", "refunded", "void"],"session_status": ["scheduled", "cancelled"],"subscription_status": ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "canceled", "unpaid", "paused"],"user_role": ["member", "admin"],"waitlist_status": ["waiting", "promoted", "cancelled", "expired"]
          }
        }
} as const
