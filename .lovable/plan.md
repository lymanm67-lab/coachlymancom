# Bobcat Hub member logins, invites and approvals

## What you get
- **Member sign-in on the hub**: a "Member login" button in the Bobcat Hub menu. It opens a hub-styled sign-in page with no Coach Lyman branding, and it works on akroncantonbobcats.com. Forgot password is included.
- **Invite only**: no public sign-up. You send an email invite from a new **Members & Invites** tab in Bobcat Hub Content and choose a level for each person:
  - **Viewer**: sees members-only items such as reports.
  - **Contributor**: can also send in photos, reports and calendar/event updates.
  - **Editor**: can also suggest edits to existing agendas, events and T-BAR updates.
  - **Approver**: reviews and approves or rejects what members send in (Kateri).
  - **Webmaster**: full control, and posts go live right away (you).
  You can change a member's level or remove them at any time.
- **Member area ("My Hub")**: once signed in, members get forms to upload photos, upload a report (PDF, Word or image), and suggest a calendar event or update. They also see the status of each item: Pending, Approved or Rejected (with a note).
- **Approval queue**: a new **Approvals** tab for you and Kateri. It previews each item, lets you edit it, then Approve (publishes it to the hub) or Reject (with a reason). You both get an email when something new comes in, and the member gets an email when a decision is made.
- **Secure reports**: reports are never public. Only approvers and you can open them, unless you mark an approved report "Share with members", which lets signed-in members view it.
- **Setup**: Kateri (zetaldy90@gmail.com) is invited as an Approver when this is built.

## Flow
```text
Member invited -> sets password -> My Hub -> submits photo/report/event
   -> Approvals queue (Lyman or Kateri) -> Approve -> live on hub
                                         -> Reject  -> member notified
Webmaster posts -> live immediately
```

## Technical details
- Roles: new `ebn_member_roles` table (user_id, level enum viewer/contributor/editor/approver/webmaster), plus a security-definer `ebn_has_level()` helper. Existing admins count as webmaster. Roles are never kept on the profile.
- `ebn_invites` table plus an admin-only edge function `ebn-invite` using the auth admin invite with a redirect to the hub's set-password page. It assigns the level when the invite is accepted.
- `ebn_submissions` table (kind photo/report/event/edit, payload jsonb, file paths, status, reviewer, note) with RLS: submitters see their own rows; approvers and webmaster see and update all of them. Approving copies the data into the existing ebn_events / ebn_photos / ebn_albums / ebn_tbar_updates tables as published.
- Storage: uploads go to the private `ebn-media` bucket under `submissions/{user_id}/`, and reports go to a new private `ebn-reports` bucket. Access is checked by RLS using the level helper. Approved photos are served through the existing ebn-media-urls signer.
- Emails go through the existing EBN sender identity (replies to ebnakroncanton@gmail.com).
- New pages: /ebn/login, /ebn/set-password, /ebn/my-hub (fullscreen, listed in fullscreenRoutes). The admin tabs are added to the existing EBNContent page.
- Grants and RLS are set on every new table. Every role is tested end to end: invite, sign-in, submit, approve, reject, and reports staying private.
