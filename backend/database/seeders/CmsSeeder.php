<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\CmsBlock;
use App\Models\Post;
use App\Models\Tag;
use App\Models\AdoptablePet;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CmsSeeder extends Seeder
{
    public function run(): void
    {
        $categories = collect([
            ['name' => 'Rescue stories', 'slug' => 'rescue-stories', 'description' => 'A new beginning for every animal.'],
            ['name' => 'Field notes', 'slug' => 'field-notes', 'description' => 'Updates from our rescue and community work.'],
            ['name' => 'People of Good Paws', 'slug' => 'people-of-good-paws', 'description' => 'Meet the volunteers and fosters behind every second chance.'],
            ['name' => 'Ways to help', 'slug' => 'ways-to-help', 'description' => 'Practical ways to support animals and their people.'],
        ])->mapWithKeys(fn (array $category) => [
            $category['slug'] => Category::updateOrCreate(['slug' => $category['slug']], $category),
        ]);

        $tagNames = ['Adoption', 'Fostering', 'Community', 'Animal care'];
        $tags = collect($tagNames)->mapWithKeys(function (string $name): array {
            $tag = Tag::updateOrCreate(['slug' => Str::slug($name)], ['name' => $name]);
            return [$tag->slug => $tag];
        });

        $stories = [
            [
                'category' => 'rescue-stories', 'author_name' => 'Maya Chen', 'author_role' => 'Rescue coordinator',
                'title' => 'The quiet work of helping a shy dog feel safe again', 'slug' => 'helping-a-shy-dog-feel-safe',
                'excerpt' => 'For Juniper, the first milestone was not a big one. It was choosing to nap in a sunbeam.',
                'content' => "When Juniper arrived, the world felt too loud. She watched from the back of her kennel while our team gave her the one thing she needed most: time.\n\nOur care team built a gentle routine around her. Meals arrived at the same hour. Walks began in the quietest part of the yard. Nobody asked her to be brave before she was ready.\n\nA foster family eventually offered a peaceful home and a soft place to land. A few weeks later, Juniper started greeting them at the door. Her story is a reminder that progress can be quiet, and that patient care makes room for trust to grow.",
                'image' => 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85',
                'minutes' => 4, 'featured' => true, 'tags' => ['adoption', 'animal-care'],
            ],
            [
                'category' => 'field-notes', 'author_name' => 'Jordan Lee', 'author_role' => 'Field volunteer',
                'title' => 'A Saturday morning at the neighborhood pet pantry', 'slug' => 'saturday-at-the-pet-pantry',
                'excerpt' => 'Neighbors, volunteers, and a few very enthusiastic dogs made this month’s pantry day special.',
                'content' => "The pantry opens at ten, but the first volunteers arrive well before that. They sort food by size, set out leashes, and make sure every family can ask for what they need without feeling rushed.\n\nThis month, more than forty households stopped by. Thanks to our community, each left with food, supplies, and a little extra support for the animals they love.",
                'image' => 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85',
                'minutes' => 3, 'featured' => false, 'tags' => ['community', 'animal-care'],
            ],
            [
                'category' => 'people-of-good-paws', 'author_name' => 'Maya Chen', 'author_role' => 'Rescue coordinator',
                'title' => 'Meet Sam: the foster who turned a spare room into a soft landing', 'slug' => 'meet-sam-foster-volunteer',
                'excerpt' => 'One open door and a little patience helped three kittens begin their next chapter.',
                'content' => "Sam started fostering with a simple goal: help one animal at a time. The spare room became a safe, quiet space where kittens could rest and learn the rhythms of a home.\n\nFostering can be short-term, flexible, and supported by our team. Sam says the best part is watching a once-cautious animal discover a favorite toy.",
                'image' => 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1200&q=85',
                'minutes' => 3, 'featured' => false, 'tags' => ['fostering', 'community'],
            ],
            [
                'category' => 'ways-to-help', 'author_name' => 'Avery Brooks', 'author_role' => 'Community care lead',
                'title' => 'Small ways to make a big difference for animals in transition', 'slug' => 'small-ways-to-help-animals',
                'excerpt' => 'From a bag of food to an hour of your time, practical support adds up to second chances.',
                'content' => "There is no single way to help. Some people foster, some drive animals to appointments, and others keep our pantry shelves stocked.\n\nStart with what feels manageable. A shared post can help an animal find a home. A short volunteer shift can give our care team a much-needed hand. Every act of care helps us meet the next need.",
                'image' => 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=85',
                'minutes' => 2, 'featured' => false, 'tags' => ['fostering', 'community'],
            ],
            [
                'category' => 'rescue-stories', 'author_name' => 'Jordan Lee', 'author_role' => 'Field volunteer',
                'title' => 'A new chapter for two senior companions', 'slug' => 'new-chapter-for-senior-companions',
                'excerpt' => 'After a difficult move, Pepper and Olive found the calm, caring home they needed together.',
                'content' => "Pepper and Olive had spent years side by side. When their family could no longer care for them, our team made a promise to keep them together.\n\nTheir new home has a sunny porch, familiar routines, and people who understand that older animals deserve a little extra time and a lot of love.",
                'image' => 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85',
                'minutes' => 3, 'featured' => false, 'tags' => ['adoption', 'animal-care'],
            ],
        ];

        foreach ($stories as $story) {
            $post = Post::updateOrCreate(
                ['slug' => $story['slug']],
                [
                    'category_id' => $categories[$story['category']]->id,
                    'author_name' => $story['author_name'],
                    'author_role' => $story['author_role'],
                    'title' => $story['title'],
                    'excerpt' => $story['excerpt'],
                    'content' => $story['content'],
                    'featured_image_url' => $story['image'],
                    'read_time_minutes' => $story['minutes'],
                    'is_featured' => $story['featured'],
                    'status' => 'published',
                    'published_at' => now()->subDays(collect($stories)->search(fn ($item) => $item['slug'] === $story['slug']) * 8 + 2),
                ],
            );
            $post->tags()->sync(collect($story['tags'])->map(fn (string $slug) => $tags[$slug]->id)->all());
        }

        $blocks = [
            ['key' => 'home-hero', 'section' => 'hero', 'title' => "Every good\nstory needs a\npaw-some turn.", 'body' => 'We give cats and dogs a safe place to land, kind people in their corner, and the chance to find a family of their own.', 'image_url' => 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85', 'cta_label' => 'Meet your match', 'cta_url' => 'mailto:hello@goodpawsrescue.org?subject=I%27d%20like%20to%20adopt'],
            ['key' => 'home-intro', 'section' => 'home', 'title' => 'A safe place to land. A loving place to call home.', 'body' => 'Good Paws Rescue brings animals and caring people together. We provide thoughtful, practical support from the first day of rescue through the day a new family says welcome home.', 'cta_label' => 'Read our stories', 'cta_url' => '/blog'],
            ['key' => 'home-impact', 'section' => 'home', 'title' => 'Care that meets each animal where they are.', 'body' => 'A safe bed, patient medical care, a foster family, and a thoughtful match can change everything. Every animal gets the time and support they need to begin again.', 'cta_label' => 'How we help', 'cta_url' => '/about'],
            ['key' => 'impact-rescues', 'section' => 'impact_stats', 'title' => '250+ animals helped', 'subtitle' => 'Rescue and recovery', 'body' => 'Every number represents an animal who received a safe place to land.', 'sort_order' => 1],
            ['key' => 'impact-fosters', 'section' => 'impact_stats', 'title' => '80+ foster homes', 'subtitle' => 'Community care', 'body' => 'A growing network of people gives pets room to heal and grow.', 'sort_order' => 2],
            ['key' => 'impact-matches', 'section' => 'impact_stats', 'title' => '190+ happy matches', 'subtitle' => 'Forever homes', 'body' => 'Thoughtful adoptions help every animal find the right family.', 'sort_order' => 3],
            ['key' => 'program-rescue', 'section' => 'programs', 'title' => 'Rescue & recovery', 'body' => 'A safe landing, patient care, and time to feel at home again.'],
            ['key' => 'program-foster', 'section' => 'programs', 'title' => 'Foster families', 'body' => 'Everyday homes give animals room to relax while they wait.'],
            ['key' => 'program-adoption', 'section' => 'programs', 'title' => 'Thoughtful adoptions', 'body' => 'We help each animal find a person who feels like their person.'],
            ['key' => 'about-mission', 'section' => 'about', 'title' => 'A kinder path to a forever home.', 'body' => 'We are a community-powered rescue working to make every transition safer and every adoption more thoughtful. Rescue is only the beginning: care, connection, and belonging are what come next.', 'media_url' => 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85', 'cta_label' => 'Explore our stories', 'cta_url' => '/blog'],
            ['key' => 'about-care', 'section' => 'about', 'title' => 'The little things are the big things.', 'body' => 'A familiar routine. A check-in from a foster coordinator. A quiet corner to rest. We build our work around the individual needs of every animal in our care.'],
        ];

        foreach ($blocks as $block) {
            CmsBlock::updateOrCreate(['key' => $block['key']], $block + ['is_active' => true]);
        }

        User::updateOrCreate(['email' => 'admin@petnonprofit.test'], ['name' => 'Good Paws CMS Admin', 'password' => Hash::make('password')]);
        foreach ([
            ['name'=>'Milo','species'=>'dog','breed'=>'Terrier mix','age_label'=>'2 years','gender'=>'Male','status'=>'available','summary'=>'A cheerful companion who loves neighborhood walks.','story'=>'Milo arrived unsure of people and is ready for a patient family.','image_url'=>'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80','is_featured'=>true],
            ['name'=>'Poppy','species'=>'cat','breed'=>'Domestic shorthair','age_label'=>'8 months','gender'=>'Female','status'=>'available','summary'=>'A gentle kitten who enjoys sunny windows and soft blankets.','story'=>'Poppy grew into an affectionate young cat in foster care.','image_url'=>'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=80','is_featured'=>true],
            ['name'=>'Biscuit','species'=>'dog','breed'=>'Beagle mix','age_label'=>'5 years','gender'=>'Male','status'=>'available','summary'=>'An easygoing friend who is happiest near his people.','story'=>'Biscuit is learning that every day brings a safe place to rest.','image_url'=>'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80','is_featured'=>false],
        ] as $pet) AdoptablePet::updateOrCreate(['name' => $pet['name']], $pet);
    }
}
