# Profile Module Integration Guide

This guide shows how to integrate the Profile screen into the DealerEdge application.

## Files Created

1. **Profile Screen Component**: `/src/modules/profile/screens/profile/index.tsx`
2. **Styles**: `/src/modules/profile/screens/profile/styles.ts`
3. **Type Definitions**: `/src/types/profile.ts`
4. **Module Index**: `/src/modules/profile/index.ts`

## Integration Steps

### 1. Add Profile Route to App.tsx

Add the following import to your `App.tsx`:

```typescript
import { ProfileScreen } from "./modules/profile";
import { PersonIcon } from "@mui/icons-material/Person"; // or your preferred icon
```

### 2. Add Profile Resource to Refine Resources Array

In the `resources` array in `App.tsx`, add:

```typescript
{
  name: "profile",
  list: "/profile",
  meta: {
    canDelete: false,
    icon: <PersonIcon />,
    label: "Profile Settings"
  },
},
```

### 3. Add Profile Route to Routes

In the authenticated routes section of `App.tsx`, add:

```typescript
<Route path="/profile">
  <Route
    index
    element={
      <CanAccess
        resource="profile"
        action="show"
        fallback={<Unauthorized />}
      >
        <ProfileScreen />
      </CanAccess>
    }
  />
</Route>
```

### 4. Update Access Control Provider (Optional)

If you want to control access to the profile screen, update your `accessControlProvider` to include profile permissions.

### 5. Backend API Integration

The profile screen expects the following API endpoints:

#### GET /profile (or /me)
Returns current user profile data matching the `ProfileData` interface.

#### PUT /profile/:id
Updates user profile data and accepts the `ProfileUpdateRequest` interface.

#### POST /profile/avatar (Optional)
Handles avatar file uploads if using separate avatar upload endpoint.

## Component Features

### UI Components Included:

1. **Profile Header Section:**
   - Circular avatar with upload functionality
   - Editable user name fields
   - Bio/tagline field
   - Role and company fields
   - Phone number with edit icon

2. **Notifications Section:**
   - Toggle switches for:
     - In app notifications
     - Email notifications
     - SMS notifications

3. **Select Frequency Section:**
   - Radio-style toggle options for:
     - Instant
     - Daily
     - Weekly

4. **Language Section:**
   - Radio-style toggle options for:
     - English
     - French

5. **Action Buttons:**
   - Cancel button (resets form)
   - Save Profile button (submits changes)

### Technical Features:

- **Form Validation**: Uses Yup schema validation
- **File Upload**: Avatar upload with preview
- **Responsive Design**: Mobile-first responsive layout
- **Loading States**: Shows loading indicators during API calls
- **Error Handling**: Displays validation and API errors
- **Dirty State Detection**: Save button only enabled when form has changes
- **Notifications**: Success/error notifications on save

### Form Data Structure:

The component handles a `ProfileFormData` interface that includes:
- Personal information (name, bio, role, company, phone)
- Notification preferences
- Frequency settings (mutually exclusive)
- Language settings (mutually exclusive)
- Avatar file upload

### Styling:

- Consistent with existing DealerEdge design system
- Uses Material-UI theme variables
- Responsive grid layout
- Card-based sections
- Professional color scheme
- Hover effects and transitions

## Usage Example

```typescript
import { ProfileScreen } from "./modules/profile";

// In your routes
<Route path="/profile" element={<ProfileScreen />} />
```

The component will automatically:
- Load current user data using `useGetIdentity`
- Handle form submission with `useUpdate`
- Show notifications using `useNotification`
- Manage form state and validation

## Customization

### Styling
Modify the styles in `/src/modules/profile/screens/profile/styles.ts` to match your design requirements.

### Validation
Update the Yup schema in the component to add or modify validation rules.

### API Integration
The component uses Refine's `useUpdate` hook with a "profile" resource. Ensure your data provider handles this resource correctly.

### Additional Fields
Add new fields to the `ProfileFormData` interface and corresponding UI components as needed.