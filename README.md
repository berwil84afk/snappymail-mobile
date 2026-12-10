# Mobile Swipe for SnappyMail

**English** | [Deutsch](README.de.md)

A plugin for the [SnappyMail](https://snappymail.eu/) webmail that makes the mobile layout feel like a mail app: swipe gestures for the message list and the message view, pull to refresh, and larger touch targets.

It only adds CSS and JavaScript. SnappyMail itself is not modified, so updates keep working, and no mail data is stored or sent anywhere by the plugin.

Tested with SnappyMail 3.3.1 on Android (Chrome). Requires SnappyMail 2.38 or newer.

## Features

| Where | Gesture | Default action |
|---|---|---|
| Message list | Swipe a message **left** | Delete (move to trash) |
| Message list | Swipe a message **right** | Mark as read / unread |
| Message list | Swipe **right** outside the messages (e.g. on the search bar) | Open the folder panel |
| Folder panel | Swipe **left** on the panel, or tap next to it | Close the panel |
| Message list | At the top, **pull down** | Refresh the list |
| Open message | Swipe **left** | Next message |
| Open message | Swipe **right** | Previous message |

Details:

- A swipe in the list shows a coloured background with icon and label (red = delete, blue = read/unread, green = archive). The action only runs once you have swiped about a third of the width. A shorter swipe snaps back, so nothing happens by accident.
- Deleting uses SnappyMail's own trash function. In the trash and spam folder SnappyMail asks before deleting permanently.
- Scrolling and tapping work as before. A tap on the checkbox still selects a message.
- In an open message, swiping does nothing while you select text, zoom in, or scroll a wide mail or table sideways.
- The screen edges are left alone, because Android uses them for its own back gesture. To go back to the list use ✖ or your phone's back gesture.
- Touch friendly sizes: buttons at least 44 px, list rows at least 56 px, wider folder panel (80 % of the screen, max. 320 px).
- A floating round "compose" button at the bottom right.
- Only active in SnappyMail's mobile layout (screens up to 799 px wide) and only for touch input. On desktop nothing changes.

## Installation

1. Download `mobile-swipe-<version>.zip` from the [releases](../../releases).
2. Unpack it into the plugin folder of your SnappyMail installation, using SFTP or your hosting provider's file manager. The result must be:
   ```
   <snappymail>/data/_data_/_default_/plugins/mobile-swipe/index.php
   ```
   If you moved the data folder (`APP_DATA_FOLDER_PATH` in `include.php`), use `<data folder>/_data_/_default_/plugins/` instead.
3. Open the admin panel (`https://<your-snappymail>/?admin`) → **Extensions**.
4. Turn on **Enable extensions** if it is off, then tick **Mobile Swipe**.
5. On your phone reload SnappyMail (or sign out and in again) so the browser picks up the new files.

### Update

Replace the `mobile-swipe` folder with the new version and reload SnappyMail on your phone. Your settings are kept.

### Uninstall

Untick the plugin in the admin panel and delete the `mobile-swipe` folder.

## Settings

Admin panel → Extensions → cog wheel next to Mobile Swipe:

| Setting | Options | Default |
|---|---|---|
| Swipe left in message list | Delete, Archive, Mark read/unread, Nothing | Delete |
| Swipe right in message list | Delete, Archive, Mark read/unread, Nothing | Mark read/unread |
| Swipe left in an open message | Next, Previous, Back to the list, Nothing | Next |
| Swipe right in an open message | Next, Previous, Back to the list, Nothing | Previous |
| Swipe right on the message list opens the folder panel | on / off | on |
| Pull down to refresh the message list | on / off | on |
| Floating compose button | on / off | on |

The settings apply to all users of the installation.

## Troubleshooting

- **Nothing happens:** the gestures only work in the mobile layout (narrow screen) and with touch. Check that the plugin is ticked in the admin panel and reload the page on the phone.
- **Old behaviour after an update:** the browser still has the old files cached. Sign out and in again, or clear the site data for your SnappyMail address.
- **Archive does nothing / asks for a folder:** set an archive folder in SnappyMail (Settings → Folders → System folders).

## License

MIT, see [LICENSE](LICENSE).
