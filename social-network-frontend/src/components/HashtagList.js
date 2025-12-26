import React from 'react';
import { Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

function HashtagList({ hashtags, onHashtagClick }) {
    const navigate = useNavigate();

    if (!hashtags || hashtags.length === 0) {
        return null;
    }

    const handleClick = (hashtag) => {
        if (onHashtagClick) {
            onHashtagClick(hashtag);
        } else {
            navigate(`/hashtag/${hashtag.replace('#', '')}`);
        }
    };

    return (
        <div className="mt-2">
            {hashtags.map((hashtag, index) => {
                const hashtagName = hashtag.startsWith('#') ? hashtag : `#${hashtag}`;
                return (
                    <Badge
                        key={index}
                        bg="primary"
                        className="me-1 mb-1"
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleClick(hashtag)}
                    >
                        {hashtagName}
                    </Badge>
                );
            })}
        </div>
    );
}

export default HashtagList;

