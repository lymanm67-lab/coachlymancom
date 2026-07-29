## Goal
Create a reusable "Growth Tools Partners" contact list from the 22 addresses you provided. No campaign, no send.

## What I'll do
1. Insert all 22 emails into the broadcast contacts table with:
   - `tags`: `["growth-tools-partners"]`
   - `source`: `growth-tools-partners`
   - `status`: `active`
2. Use an upsert on email so any address already in the list just gets the new tag added instead of duplicating.
3. Verify the count comes back as 22 tagged contacts.

## Where you'll see it
Email Broadcast Center (`/admin/broadcasts`) — search or filter by the `growth-tools-partners` tag. When you're ready to send, that tag becomes the recipient segment in the Builder.

## Technical notes
- Data-only change via the insert tool. No schema migration, no edge function changes, no frontend changes.
- Emails included: nhenry@precisefinancialsolutionsinc.com, ligginslandscaping@gmail.com, rainshadowgal@gmail.com, dennis@e-quipus.org, ashworth44@iinet.net.au, spicyinterpreter@gmail.com, shidan024@gmail.com, guidesharon@gmail.com, brett@belargerthan.com, toyin@skillsultants.com, pearly@voiceforempathy.com, itshazeljune@gmail.com, kylajanefeudoacc@gmail.com, nswann22@gmail.com, jamie@pagestoplatform.com, plinnyphoenix@gmail.com, contact@estuarycourts.com, fabi@fabianastringa.com, djoumana.boughazi@gmail.com, tinylessons1@gmail.com, jody@jodymcroberts.com, tewnewsletters@gmail.com
