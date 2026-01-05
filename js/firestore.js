rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read access for events and sermons
    match /events/{eventId} {
      allow read: if true;
      allow write: if request.auth != null && 
                   request.auth.token.admin == true;
    }
    
    match /sermons/{sermonId} {
      allow read: if true;
      allow write: if request.auth != null && 
                   request.auth.token.admin == true;
    }
    
    match /rsvps/{rsvpId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow delete: if request.auth != null && 
                    request.auth.uid == resource.data.userId;
    }
    
    // Admin-only collections
    match /admin/{document=**} {
      allow read, write: if request.auth != null && 
                         request.auth.token.admin == true;
    }
  }
}