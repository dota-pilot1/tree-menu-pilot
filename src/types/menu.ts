export interface MenuRecord {
  id: number;
  code: string;
  parent_id: number | null;
  label: string;
  label_key: string | null;
  path: string | null;
  icon: string | null;
  is_external: boolean;
  required_role: string | null;
  required_permission: string | null;
  visible: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// Tree view version for UI
export interface MenuItem extends MenuRecord {
  children?: MenuItem[];
  isOpen?: boolean;
}
